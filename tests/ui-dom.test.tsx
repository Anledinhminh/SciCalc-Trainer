// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, fireEvent, waitFor, cleanup, act } from '@testing-library/react';
import { App } from '../src/App';
import { Calculator } from '../src/components/calculator/Calculator';
import { useCalculatorStore } from '../src/store/calculatorStore';
import { useTrainerStore } from '../src/store/trainerStore';
import {
  CALC_STORAGE_KEY,
  loadPersistedCalculatorState,
  clearPersistedCalculatorState,
} from '../src/store/calculatorPersistence';

describe('SC-X1 Real DOM UI, Keyboard, Persistence & Haptics Tests', () => {
  beforeEach(() => {
    clearPersistedCalculatorState();
    window.localStorage.clear();
    useCalculatorStore.getState().resetAll();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders full <App /> with SC-X1 LCD, Keypad, Walkthrough, and zero KaTeX errors', () => {
    const { container, getByText } = render(<App />);
    expect(getByText('SC-X1')).toBeTruthy();
    expect(container.querySelector('.hw-lcd-glass')).toBeTruthy();
    expect(container.querySelector('[data-key-id="KEY_EXE"]')).toBeTruthy();
    expect(container.querySelectorAll('.katex-error').length).toBe(0);
  });

  it('handles virtual keypad clicks for 1 ÷ 3 = and S⇔D repeating decimal cycle in DOM', () => {
    const { container } = render(<Calculator />);
    const clickKey = (id: string) => {
      const btn = container.querySelector(`[data-key-id="${id}"]`);
      expect(btn, `Expected button ${id}`).toBeTruthy();
      fireEvent.click(btn!);
    };

    clickKey('KEY_1');
    clickKey('KEY_DIV');
    clickKey('KEY_3');
    clickKey('KEY_EXE');
    expect(useCalculatorStore.getState().result?.displayLatex).toBe('\\frac{1}{3}');

    // First S⇔D shows repeating decimal 0.\overline{3}
    clickKey('KEY_SD');
    expect(useCalculatorStore.getState().resultDisplayMode).toBe('REPEATING');
    expect(useCalculatorStore.getState().result?.displayLatex).toContain('\\overline{3}');
    expect(container.querySelectorAll('.katex-error').length).toBe(0);

    // Second S⇔D shows decimal
    clickKey('KEY_SD');
    expect(useCalculatorStore.getState().resultDisplayMode).toBe('DECIMAL');
  });

  it('processes physical keyboard shortcuts (2+3 Enter, Shift+Enter ≈, : multi-statement)', () => {
    render(<Calculator />);

    for (const key of ['2', '+', '3', 'Enter']) {
      fireEvent.keyDown(window, { key });
    }
    expect(useCalculatorStore.getState().result?.raw).toBe(5);

    // Clear and compute 1/3 with Shift+Enter (≈ forced decimal)
    fireEvent.keyDown(window, { key: 'Escape' });
    for (const key of ['1', '/', '3']) {
      fireEvent.keyDown(window, { key });
    }
    fireEvent.keyDown(window, { key: 'Enter', shiftKey: true });
    expect(useCalculatorStore.getState().resultDisplayMode).toBe('DECIMAL');
    expect(useCalculatorStore.getState().result?.decimal).toContain('0.333333');

    // Multi-statement via ':' key -> 4+1:Ans*2
    fireEvent.keyDown(window, { key: 'Escape' });
    for (const key of ['4', '+', '1', ':', '2', '*', '3', 'Enter']) {
      fireEvent.keyDown(window, { key });
    }
    expect(useCalculatorStore.getState().multiStmtDisp).toBe(true);
    expect(useCalculatorStore.getState().result?.raw).toBe(5);
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(useCalculatorStore.getState().multiStmtDisp).toBe(false);
    expect(useCalculatorStore.getState().result?.raw).toBe(6);
  });

  it('isolates external <input> typing while releasing LCD <input> focus on Escape', () => {
    const { container } = render(
      <div>
        <input data-testid="external-search" />
        <Calculator />
      </div>
    );

    const extInput = container.querySelector('[data-testid="external-search"]') as HTMLInputElement;
    extInput.focus();
    fireEvent.keyDown(extInput, { key: '7' });
    expect(useCalculatorStore.getState().expression).toBe('');

    // Simulate an input inside .hw-lcd-glass
    const lcd = container.querySelector('.hw-lcd-glass')!;
    const lcdInput = document.createElement('input');
    lcd.appendChild(lcdInput);
    lcdInput.focus();
    fireEvent.keyDown(lcdInput, { key: '5' });
    expect(useCalculatorStore.getState().expression).toBe('');

    // Press Escape inside LCD input -> releases focus & dispatches KEY_AC
    useCalculatorStore.setState({ expression: '99' });
    fireEvent.keyDown(lcdInput, { key: 'Escape' });
    expect(useCalculatorStore.getState().expression).toBe('');
    lcd.removeChild(lcdInput);
  });

  it('persists setup & memory registers to localStorage and clears on SHIFT+9 -> 3 -> =', () => {
    const store = useCalculatorStore.getState();
    store.setAngleUnit('DEG');
    store.pressKey('KEY_4');
    store.pressKey('KEY_2');
    store.pressKey('KEY_STO');
    store.pressKey('KEY_NEG'); // Store 42 into A

    const raw = window.localStorage.getItem(CALC_STORAGE_KEY);
    expect(raw).toBeTruthy();

    const hydrated = loadPersistedCalculatorState();
    expect(hydrated.angleUnit).toBe('DEG');
    expect(hydrated.variables?.A).toBe(42);

    // Hardware RESET All: SHIFT + 9 -> 3 -> =
    store.pressKey('KEY_SHIFT');
    store.pressKey('KEY_9');
    store.pressKey('KEY_3');
    store.pressKey('KEY_EXE');

    expect(window.localStorage.getItem(CALC_STORAGE_KEY)).toBeNull();
    expect(useCalculatorStore.getState().angleUnit).toBe('RAD');
    expect(useCalculatorStore.getState().variables.A).toBe(0);
  });

  it('triggers navigator.vibrate haptic feedback when enabled and suppresses when muted', () => {
    const vibrateMock = vi.fn(() => true);
    Object.defineProperty(navigator, 'vibrate', {
      value: vibrateMock,
      configurable: true,
      writable: true,
    });

    const { container } = render(<Calculator />);
    const btn1 = container.querySelector('[data-key-id="KEY_1"]')!;
    const btnExe = container.querySelector('[data-key-id="KEY_EXE"]')!;

    fireEvent.click(btn1);
    expect(vibrateMock).toHaveBeenCalledWith(8);

    fireEvent.click(btnExe);
    expect(vibrateMock).toHaveBeenCalledWith(12);

    vibrateMock.mockClear();
    act(() => {
      useCalculatorStore.getState().toggleSound();
    });
    fireEvent.click(btn1);
    expect(vibrateMock).not.toHaveBeenCalled();
  });

  it('lazy-loads SETUP overlay and TABLE mode screen cleanly via React Suspense', async () => {
    const { container } = render(<Calculator />);
    const clickKey = (id: string) => {
      const btn = container.querySelector(`[data-key-id="${id}"]`)!;
      fireEvent.click(btn);
    };

    // Open SHIFT + MENU (SETUP)
    clickKey('KEY_SHIFT');
    clickKey('KEY_MODE');
    await waitFor(() => {
      const text = container.querySelector('.hw-lcd-glass')?.textContent ?? '';
      expect(text).toContain('SETUP');
      expect(text).toContain('MathI/MathO');
    });

    // Close and open MENU -> 8 (TABLE)
    clickKey('KEY_AC');
    clickKey('KEY_MODE');
    clickKey('KEY_8');
    await waitFor(() => {
      expect(container.querySelector('.hw-lcd-glass')?.textContent).toContain('f(x)');
    });
  });

  it('switches Guided Trainer to 212 Interactive Tricks, shows #01 + magicNumbers + trapWarning, tracks progress & advances via Next Trick', async () => {
    useTrainerStore.setState({
      activeView: 'guided',
      guidedSource: 'core',
      dynamicProblem: null,
      completedTrickIds: [],
      locale: 'vi',
    });

    const { container, getByRole, getByText } = render(<App />);

    // Switch to 212 Trick Lỏ (Interactive) tab
    const tricksTab = getByRole('tab', { name: /212 Trick Lỏ/i });
    fireEvent.click(tricksTab);

    await waitFor(() => {
      expect(container.textContent).toContain('TRICK #01 / 212');
      expect(container.textContent).toContain('0 / 212');
      expect(container.textContent).toContain('Lưu ý bẫy đề');
    });

    // Click Next Trick button -> advances cleanly to #02
    const nextTrickBtn = getByText(/Trick kế tiếp #02/i);
    fireEvent.click(nextTrickBtn);

    await waitFor(() => {
      expect(container.textContent).toContain('TRICK #02 / 212');
    });

    // Zero KaTeX errors across trick rendering
    expect(container.querySelectorAll('.katex-error').length).toBe(0);
  });

  it('opens a trick directly from TrickVault into its dedicated Guided Walkthrough with zero shared fallback', async () => {
    useTrainerStore.setState({
      activeView: 'tricks',
      guidedSource: 'core',
      dynamicProblem: null,
      completedTrickIds: [],
      locale: 'vi',
    });

    const { container } = render(<App />);

    await waitFor(() => {
      expect(container.textContent).toContain('Luyện bấm ngay trên SC-X1 (Guided)');
    });

    const practiceButtons = Array.from(container.querySelectorAll('button')).filter((b) =>
      b.textContent?.includes('Luyện bấm ngay trên SC-X1 (Guided)')
    );
    expect(practiceButtons.length).toBeGreaterThanOrEqual(15);

    // Click the 3rd trick card's Guided button (#03)
    fireEvent.click(practiceButtons[2]);

    await waitFor(() => {
      expect(useTrainerStore.getState().activeView).toBe('guided');
      expect(useTrainerStore.getState().dynamicProblem?.trickMeta?.code).toBe('03');
      expect(container.textContent).toContain('TRICK #03 / 212');
    });
  });
});

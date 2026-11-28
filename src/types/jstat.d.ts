declare module 'jstat' {
  const jstat: {
    normal: {
      pdf(x: number, mean: number, std: number): number;
      cdf(x: number, mean: number, std: number): number;
      inv(p: number, mean: number, std: number): number;
    };
    binomial: {
      pdf(k: number, n: number, p: number): number;
      cdf(k: number, n: number, p: number): number;
    };
    poisson: {
      pdf(k: number, l: number): number;
      cdf(k: number, l: number): number;
    };
    studentt: {
      pdf(x: number, dof: number): number;
      cdf(x: number, dof: number): number;
      inv(p: number, dof: number): number;
    };
    chisquare: {
      pdf(x: number, dof: number): number;
      cdf(x: number, dof: number): number;
      inv(p: number, dof: number): number;
    };
    mean(arr: number[]): number;
    median(arr: number[]): number;
    variance(arr: number[], flag?: boolean): number;
    stdev(arr: number[], flag?: boolean): number;
    quartiles(arr: number[]): [number, number, number];
    corrcoeff(arr1: number[], arr2: number[]): number;
  };
  export default jstat;
}

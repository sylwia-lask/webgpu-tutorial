export type GpuContext = {
  device: GPUDevice;
  context: GPUCanvasContext;
  format: GPUTextureFormat;
  canvas: HTMLCanvasElement;
  maxTex2D: number;
  configureIfNeeded: () => void;
};

export type Level = {
  id: string;
  name: string;
  hint: string;

  init: (gpu: GpuContext) => void | Promise<void>;
  frame: (dt: number) => void;
  dispose?: () => void;
};

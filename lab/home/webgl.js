// WebGL 을 쓸 수 있는지 한 번만 확인한다. 없으면 3D 장식만 건너뛰고 글과 그림은 그대로 보인다.
const probe = document.createElement('canvas');
const gl = probe.getContext('webgl2') || probe.getContext('webgl');
export const webgl = !!gl;
gl?.getExtension('WEBGL_lose_context')?.loseContext();

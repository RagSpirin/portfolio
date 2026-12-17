// 시안 2 전용(?look=2). Hairline(MIT, lucasmarkes)의 terrain: 포인터 주변 기둥이 솟는 선 그림을 목표 구역 머리에 둔다.
import { terrain } from './vendor/hairline/index.js';
addEventListener('load', () => {
  const goal = document.querySelector('.fin .fw');
  if (!goal || goal.querySelector('.l2-figure')) return;
  const box = document.createElement('div');
  box.className = 'l2-figure';
  goal.prepend(box);
  terrain(box, { theme: 'dark', intensity: .7, play: true, label: '포인터를 따라 기둥이 솟는 그레이박스 지형 그림' });
});

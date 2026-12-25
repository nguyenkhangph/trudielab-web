// Hai bài xem miễn phí. Mọi nút "Xem miễn phí" trên trang gọi xemThu: cuộn tới khung video và phát luôn.
export const XEM_THU = ['S1', 'N1']
export const xemThu = (ma = 'S1') => window.dispatchEvent(new CustomEvent('xem-thu', { detail: ma }))

/* Rings that have a virtual try-on.
   photo   = picture shown on the shop page
   cut     = the ring with the background removed (front view, finger runs up the page), used by the try-on
   cw, ch  = pixel size of the cut-out
   widthMm = width of the ring across the finger in millimetres (estimate: measure the real ring and edit)
   noband  = true when the cut-out already contains the whole visible band */
window.PRODUCTS = [
  { id: "pre-rings-01", name: "Ring 01", photo: "images/catalog/pre-rings-01.jpg", cut: "images/tryon/r01.png", cw: 720, ch: 373, widthMm: 21, noband: true, mesh: true, fh: 0.4694, aCon: 1.38, aBri: 1.05, shankH: 3.2, tFace: 1.8, tShank: 1.05, metal: 0.82, rough: 0.26, env: 0.6, dome: 0.6, face: true, clean: true, contrast: 1.12, sat: 1.6, shine: 0.76, sparkle: 0.78, bmul: 1.0, bcap: 0.93, warpT: 0.75, warpDrop: 0.06, warpK: 0.10, botCurve: 0.08, endDark: 3.0, rim: 0.3, over: 0.09 },
  { id: "pre-rings-02", name: "Ring 02", photo: "images/catalog/pre-rings-02.jpg", cut: "images/tryon/r02.png", cw: 720, ch: 332, widthMm: 19.5, noband: true, mesh: true, cut3: true, fh: 0.461, aCon: 1.34, aBri: 1.05, shankH: 3.4, tFace: 1.8, tShank: 1.05, metal: 0.82, rough: 0.26, env: 0.6, dome: 0.6, face: true, cap: 1.22, noclip: true, clean: true, contrast: 1.32, sat: 1, shine: 1.0, sparkle: 0.9, bmul: 1.1, bcap: 1.02, warpT: 0.75, warpDrop: 0.06, warpK: 0.10, endDark: 2.2, rim: 0.3 },
  { id: "pre-rings-06", name: "Ring 06", photo: "images/catalog/pre-rings-06.jpg", cut: "images/tryon/r06.png", cw: 468, ch: 136, widthMm: 20, noband: true, mesh: true, cut3: true, fh: 0.29, aCon: 1.34, aBri: 1.05, shankH: 3.0, tFace: 1.7, tShank: 1.0, metal: 0.82, rough: 0.26, env: 0.6, dome: 0.6, face: true, contrast: 1.15, sat: 1.2, shine: 0.8, sparkle: 0.8, bmul: 1.0, bcap: 0.95, warpT: 0.75, warpDrop: 0.06, warpK: 0.10, botCurve: 0.08, endDark: 3.0, rim: 0.3, over: 0.09 },
  { id: "pre-rings-08", name: "Ring 08", photo: "images/catalog/pre-rings-08.jpg", cut: "images/tryon/r08.png", cw: 475, ch: 128, widthMm: 19, noband: true, mesh: true, cut3: true, fh: 0.27, aCon: 1.34, aBri: 1.05, shankH: 3.0, tFace: 1.7, tShank: 1.0, metal: 0.82, rough: 0.26, env: 0.6, dome: 0.6, face: true, contrast: 1.15, sat: 1.3, shine: 0.8, sparkle: 0.8, bmul: 1.0, bcap: 0.95, warpT: 0.75, warpDrop: 0.06, warpK: 0.10, botCurve: 0.08, endDark: 3.0, rim: 0.3, over: 0.09 }
];

const {review, enlarge, pictures} = require('./case-review.cjs');

review('social-motion-collection','Cab composition, workplace crops and three headline heights',async({root,page})=>{
  const crops=await pictures(root,'.dispatch-drive [data-zoom]',4);
  await enlarge(page,crops.nth(1));
  await pictures(root,'.dispatch-workplace [data-zoom]',2);
  const proofs=await pictures(root,'.dispatch-type [data-zoom]',9);
  await enlarge(page,proofs.nth(6));
});

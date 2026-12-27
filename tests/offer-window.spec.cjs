const {review, enlarge, pictures, jump, expect} = require('./case-review.cjs');

review('discount-finder','Coupon boundaries and validation, channel artwork and all 21 post templates',async({page,root,modal})=>{
  const demo=await jump(page,root.locator('a[href="#offer-check"]'),'offer-check',modal);
  const field=demo.locator('#basket');
  const amount=demo.locator('[data-total]');
  const check=async expected=>expect(await amount.evaluate(el=>el.textContent.replace(/\D/g,''))).toBe(expected);
  await check('600');
  for(const [input,total] of [['0','0'],['599','599'],['600','300'],['1 299','999'],['99999999','99999699']]){
    await field.fill(input);
    await check(total);
  }
  await demo.locator('[data-order="repeat"]').click();
  await check('99999999');
  await demo.locator('[data-order="first"]').press('Enter');
  await check('99999699');
  for(const value of ['','-1','600,30','9e4','100000000']){
    await field.fill(value);
    await expect(field).toHaveAttribute('aria-invalid','true');
    await expect(amount).toHaveText('—');
  }
  await field.fill('700');
  await check('400');
  await expect(field).not.toHaveAttribute('aria-invalid','true');
  const posts=await pictures(root,'.offers-posts [data-zoom]',21);
  const cover=root.locator('#channel-window [data-zoom]');
  await expect(root.locator('.offers-crop')).toHaveCount(2);
  for(const img of await root.locator('.offers-crop img').all()) await expect(img).toHaveAttribute('src',await cover.getAttribute('data-zoom'));
  await enlarge(page,cover);
  await enlarge(page,posts.last());
},[320,390,760,880,1024,1440]);

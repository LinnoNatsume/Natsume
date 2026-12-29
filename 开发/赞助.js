
// A local, non-persistent age declaration. Never initiate a payment.
(() => {
  const el=id=>document.getElementById(id);
  const panel=el('supportDialog'),adult=el('adultConfirm'),show=el('showTip');
  const img=el('tipImage'),gate=el('supportGate'),code=el('tipCode');
  function resetSupport(){
    adult.checked=false;show.disabled=true;gate.hidden=false;
    code.hidden=true;img.removeAttribute('src');panel.scrollTop=0
  }
  el('supportOpen').addEventListener('click',()=>{
    resetSupport();panel.showModal()
  });
  panel.addEventListener('close',resetSupport);
  panel.addEventListener('keydown',e=>e.stopPropagation());
  panel.addEventListener('click',e=>{
    if(e.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
  });
  adult.addEventListener('change',()=>{show.disabled=!adult.checked});
  show.addEventListener('click',()=>{
    if(!panel.open||!adult.checked)return;
    img.src='data:image/jpeg;base64,@TIP@';
    gate.hidden=true;code.hidden=false;
    code.querySelector('figcaption').focus({preventScroll:true});
    code.scrollIntoView({block:'nearest'})
  })
})();

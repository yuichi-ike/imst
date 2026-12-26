// リンク先が閉じた証明の中にあるときは、証明を開いてからそこへ移動する
function reveal() {
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id && document.getElementById(id);
  if (!target) return;
  for (let d = target.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
  target.scrollIntoView();
}
addEventListener('hashchange', reveal);
addEventListener('load', () => (window.MathJax?.startup?.promise ?? Promise.resolve()).then(reveal));

const proofs = [...document.querySelectorAll('details.proof')];
const button = document.querySelector('.toggle-proofs');
if (button) {
  const allOpen = () => proofs.every((d) => d.open);
  const label = () => { button.textContent = allOpen() ? '証明をすべて閉じる' : '証明をすべて開く'; };
  button.hidden = false;
  button.addEventListener('click', () => { const open = !allOpen(); proofs.forEach((d) => { d.open = open; }); });
  proofs.forEach((d) => d.addEventListener('toggle', label));
}

// 画面より長い文中の数式は、ページごと横にはみ出さないよう、その数式だけを横スクロールにする
function fitMath() {
  const tooWide = (e) => {
    const box = e.closest('p, li, dd, figcaption, h4, summary, article').clientWidth;
    return box > 0 && e.getBoundingClientRect().width > box;
  };
  for (const m of document.querySelectorAll('article mjx-container:not([display])')) {
    m.classList.remove('wide');
    m.classList.toggle('wide', tooWide(m));
  }
  // 句読点まで入れると幅を超えるときは、句読点を次の行に送る
  for (const n of document.querySelectorAll('article .nobr')) {
    n.classList.remove('loose');
    n.classList.toggle('loose', tooWide(n));
  }
}
addEventListener('load', () => window.MathJax?.startup?.promise.then(fitMath));
addEventListener('resize', fitMath);
proofs.forEach((d) => d.addEventListener('toggle', fitMath));

// 印刷時は証明をすべて出す
let closed = [];
addEventListener('beforeprint', () => { closed = proofs.filter((d) => !d.open); closed.forEach((d) => { d.open = true; }); });
addEventListener('afterprint', () => closed.forEach((d) => { d.open = false; }));

// 狭い画面では目次を閉じておく
if (matchMedia('(max-width: 60rem)').matches) document.querySelector('.toc-box')?.removeAttribute('open');

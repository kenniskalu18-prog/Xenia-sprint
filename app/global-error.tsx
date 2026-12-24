"use client";
export default function GlobalError() {
  const go = `try{var k="xs-ge";if(!sessionStorage.getItem(k)){sessionStorage.setItem(k,"1");setTimeout(function(){sessionStorage.removeItem(k)},15000);location.reload()}else{document.getElementById("again").style.display="block"}}catch(e){location.reload()}`;
  return (<html lang="en"><body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#fff", fontFamily: "system-ui,sans-serif" }}>
    <button id="again" type="button" style={{ display: "none", background: "#FFC800", border: 0, borderRadius: 16, padding: "14px 28px", fontWeight: 800 }} onClick={() => location.reload()}>TRY AGAIN</button>
    <script dangerouslySetInnerHTML={{ __html: go }} /></body></html>);
}

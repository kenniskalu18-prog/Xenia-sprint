"use client";
export default function GlobalError() {
  const go = `try{var k="xs-ge";if(!sessionStorage.getItem(k)){sessionStorage.setItem(k,"1");setTimeout(function(){sessionStorage.removeItem(k)},8000);location.reload()}else if(history.length>1)history.back();else location.replace("/")}catch(e){history.back()}`;
  return (<html lang="en"><body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#fff", color: "#6b7280", fontFamily: "system-ui,sans-serif", fontWeight: 800 }}>
    <p>Opening the last page...</p><script dangerouslySetInnerHTML={{ __html: go }} /></body></html>);
}

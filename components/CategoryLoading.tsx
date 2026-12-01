/** Shown the instant a category link is clicked, while the page itself loads. */
export default function CategoryLoading(){
  return <div className="pm-cat-skeleton" role="status" aria-label="Loading products"><div className="bar"/><div className="grid">{Array.from({length:8},(_,i)=><div className="card" key={i}/>)}</div></div>;
}

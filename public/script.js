fetch("/products")
  .then(res => res.json())
  .then(data => {
    display(data);
    document.getElementById("sort").addEventListener("change", e => {
      if (e.target.value === "low")
        data.sort((a,b)=>a.price-b.price);
      if (e.target.value === "high")
        data.sort((a,b)=>b.price-a.price);
      display(data);
    });
  });

function display(products){
  const container = document.getElementById("products");
  container.innerHTML = "";
  products.forEach(p=>{
    container.innerHTML += `
      <div>
        <img src="${p.images[0]}" width="100%">
        <h3>${p.name}</h3>
        <p>₹${p.price}</p>
      </div>
    `;
  });
}

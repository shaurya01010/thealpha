let allProducts = [];

fetch("/products")
  .then(res => res.json())
  .then(data => {
    allProducts = data;
    display(data);
  });

function display(products){
  const container = document.getElementById("products");
  container.innerHTML = "";

  products.forEach(p=>{
    container.innerHTML += `
      <div class="product-card">
        <img src="${p.images[0]}" />
        <h3>${p.name}</h3>
        <p>₹${p.price}</p>
      </div>
    `;
  });
}

/* Sorting + Filtering */
document.getElementById("sort").addEventListener("change", filterProducts);
document.getElementById("category").addEventListener("change", filterProducts);
document.getElementById("size").addEventListener("change", filterProducts);

function filterProducts(){
  let filtered = [...allProducts];

  const category = document.getElementById("category").value;
  const sort = document.getElementById("sort").value;
  const size = document.getElementById("size").value;

  if(category){
    filtered = filtered.filter(p => p.category === category);
  }

  if(size){
    filtered = filtered.filter(p => p.sizes.includes(size));
  }

  if(sort === "low"){
    filtered.sort((a,b)=>a.price-b.price);
  }

  if(sort === "high"){
    filtered.sort((a,b)=>b.price-a.price);
  }

  display(filtered);
}

/* Auto Slider */
let current = 0;
const slides = document.querySelectorAll(".slide");

setInterval(()=>{
  slides[current].classList.remove("active");
  current = (current + 1) % slides.length;
  slides[current].classList.add("active");
}, 3000);

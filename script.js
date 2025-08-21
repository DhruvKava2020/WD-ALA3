
// Helpers
const $ = (sel) => document.querySelector(sel);
const grid = $('#itemsGrid');
const form = $('#itemForm');
const searchInput = $('#searchInput');
const clearAllBtn = $('#clearAll');
const yearSpan = $('#year');

yearSpan.textContent = new Date().getFullYear();

function getItems() {
  try { return JSON.parse(localStorage.getItem('lf_items') || '[]'); } catch { return []; }
}
function setItems(items) {
  localStorage.setItem('lf_items', JSON.stringify(items));
}

function cardTemplate(item, index){
  return `
  <div class="col-sm-6 col-lg-4">
    <div class="card h-100">
      <div class="card-body">
        <span class="badge ${item.type === 'Found' ? 'bg-success' : 'bg-warning text-dark'}">${item.type}</span>
        <h5 class="card-title mt-2">${item.title}</h5>
        <p class="card-text small mb-1"><strong>Category:</strong> ${item.category}</p>
        <p class="card-text small mb-1"><strong>Location:</strong> ${item.location}</p>
        <p class="card-text">${item.details}</p>
        <p class="card-text small mb-1"><strong>Date:</strong> ${item.date}</p>
        <p class="card-text small"><strong>Contact:</strong> ${item.reporter} — ${item.contact}</p>
      </div>
      <div class="card-footer bg-transparent border-0 d-flex gap-2">
        <button class="btn btn-sm btn-outline-primary" onclick="editItem(${index})">Edit</button>
        <button class="btn btn-sm btn-outline-danger" onclick="deleteItem(${index})">Delete</button>
      </div>
    </div>
  </div>`;
}

function render(filter=''){
  const items = getItems();
  const q = filter.toLowerCase().trim();
  let out = '';
  items.forEach((it, i) => {
    const hay = `${it.title} ${it.category} ${it.location} ${it.details} ${it.type}`.toLowerCase();
    if(!q || hay.includes(q)) out += cardTemplate(it, i);
  });
  grid.innerHTML = out || '<p class="text-muted">No items yet. Be the first to report!</p>';
}

function deleteItem(i){
  const items = getItems();
  items.splice(i,1);
  setItems(items);
  render(searchInput.value);
}

function editItem(i){
  const items = getItems();
  const it = items[i];
  $('#type').value = it.type;
  $('#category').value = it.category;
  $('#title').value = it.title;
  $('#location').value = it.location;
  $('#details').value = it.details;
  $('#reporter').value = it.reporter;
  $('#contact').value = it.contact;
  $('#date').value = it.date;
  items.splice(i,1); // remove old; re-add on submit
  setItems(items);
  render(searchInput.value);
  window.location.hash = 'report';
}

function bootstrapValidate(){
  // Bootstrap validation
  form.classList.add('was-validated');
  return form.checkValidity();
}

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  if(!bootstrapValidate()) return;
  const item = {
    type: $('#type').value,
    category: $('#category').value,
    title: $('#title').value.trim(),
    location: $('#location').value.trim(),
    details: $('#details').value.trim(),
    reporter: $('#reporter').value.trim(),
    contact: $('#contact').value.trim(),
    date: $('#date').value
  };
  const items = getItems();
  items.unshift(item);
  setItems(items);
  form.reset();
  form.classList.remove('was-validated');
  render(searchInput.value);
  window.location.hash = 'listings';
});

searchInput?.addEventListener('input', (e)=> render(e.target.value));
clearAllBtn?.addEventListener('click', ()=>{
  if(confirm('Delete all local items?')){
    localStorage.removeItem('lf_items');
    render('');
  }
});

// Contact form (demo only)
const cForm = document.getElementById('contactForm');
const toast = document.getElementById('contactToast');
cForm?.addEventListener('submit', (e)=>{
  e.preventDefault();
  cForm.classList.add('was-validated');
  if(!cForm.checkValidity()) return;
  toast.classList.remove('d-none');
  setTimeout(()=>toast.classList.add('d-none'), 2500);
  cForm.reset();
  cForm.classList.remove('was-validated');
});

// Seed a couple of demo items on first run
if(!localStorage.getItem('lf_seeded')){
  setItems([
    {type:'Found', category:'Electronics', title:'USB Drive 32GB', location:'Lab 204', details:'Blue SanDisk, sticker "CE".', reporter:'Security Desk', contact:'security@campus.edu', date:new Date().toISOString().slice(0,10)},
    {type:'Lost', category:'ID Card', title:'Student ID Card', location:'Canteen area', details:'Name: A. Patel, last seen near billing counter.', reporter:'A. Patel', contact:'apXXXX@campus.edu', date:new Date().toISOString().slice(0,10)}
  ]);
  localStorage.setItem('lf_seeded', '1');
}
render();

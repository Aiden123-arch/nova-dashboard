const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const money = value => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(Number(value)||0);
const initials = name => name.split(/\s+/).map(part=>part[0]).join('').slice(0,2).toUpperCase();
const seedCustomers = [
  {id:1,name:'Olivia Rhye',email:'olivia@untitledui.com',status:'Active',joined:'Dec 08, 2026',spent:2490.00},
  {id:2,name:'Phoenix Baker',email:'phoenix@untitledui.com',status:'Active',joined:'Dec 07, 2026',spent:1840.50},
  {id:3,name:'Lana Steiner',email:'lana@untitledui.com',status:'Pending',joined:'Dec 06, 2026',spent:920.00},
  {id:4,name:'Demi Wilkinson',email:'demi@untitledui.com',status:'Active',joined:'Dec 05, 2026',spent:3200.00},
  {id:5,name:'Candice Wu',email:'candice@untitledui.com',status:'Inactive',joined:'Dec 04, 2026',spent:475.25},
  {id:6,name:'Natali Craig',email:'natali@untitledui.com',status:'Active',joined:'Dec 03, 2026',spent:1275.00},
  {id:7,name:'Drew Cano',email:'drew@untitledui.com',status:'Pending',joined:'Dec 02, 2026',spent:680.00},
  {id:8,name:'Orlando Diggs',email:'orlando@untitledui.com',status:'Active',joined:'Dec 01, 2026',spent:2100.00},
  {id:9,name:'Andi Lane',email:'andi@untitledui.com',status:'Active',joined:'Nov 29, 2026',spent:560.00},
  {id:10,name:'Kate Morrison',email:'kate@untitledui.com',status:'Inactive',joined:'Nov 27, 2026',spent:145.00},
  {id:11,name:'Kendall Jenner',email:'kendall@example.com',status:'Active',joined:'Nov 25, 2026',spent:3990.00},
  {id:12,name:'Gwyneth Paltrow',email:'gwyneth@example.com',status:'Pending',joined:'Nov 22, 2026',spent:830.00}
];
const seedOrders = [
  {id:'NV-2048',customer:'Olivia Rhye',date:'Dec 08, 2026',amount:249.00,status:'Completed'},
  {id:'NV-2047',customer:'Phoenix Baker',date:'Dec 08, 2026',amount:89.50,status:'Processing'},
  {id:'NV-2046',customer:'Lana Steiner',date:'Dec 07, 2026',amount:420.00,status:'Completed'},
  {id:'NV-2045',customer:'Demi Wilkinson',date:'Dec 07, 2026',amount:129.00,status:'Refunded'},
  {id:'NV-2044',customer:'Candice Wu',date:'Dec 06, 2026',amount:75.00,status:'Completed'},
  {id:'NV-2043',customer:'Natali Craig',date:'Dec 06, 2026',amount:315.00,status:'Processing'},
  {id:'NV-2042',customer:'Drew Cano',date:'Dec 05, 2026',amount:199.00,status:'Completed'}
];
const seedProducts = [
  {name:'Studio Headphones',category:'Electronics',price:129.00,icon:'◉',color:'lavender'},
  {name:'Everyday Backpack',category:'Accessories',price:84.50,icon:'▱',color:'blue'},
  {name:'Minimal Desk Lamp',category:'Home',price:59.00,icon:'♧',color:'peach'}
];
let customers = load('nova_customers',seedCustomers);
let orders = load('nova_orders',seedOrders);
let products = load('nova_products',seedProducts);
let currentPage = 1, pageSize = 7, chartData = [];
function load(key,fallback){try{const data=localStorage.getItem(key);return data?JSON.parse(data):fallback.map(x=>({...x}));}catch{return fallback.map(x=>({...x}));}}
function save(){localStorage.setItem('nova_customers',JSON.stringify(customers));localStorage.setItem('nova_orders',JSON.stringify(orders));localStorage.setItem('nova_products',JSON.stringify(products));}
function toast(message){const node=document.createElement('div');node.className='toast';node.textContent=message;$('#toastRegion').append(node);setTimeout(()=>node.remove(),2800);}
function statusClass(status){return `status-${status.toLowerCase()}`;}
function customerMarkup(c,actions=false){return `<tr><td><div class="customer-cell"><div class="customer-avatar">${initials(c.name)}</div><div><div class="customer-name">${escapeHTML(c.name)}</div><div class="customer-email">${escapeHTML(c.email)}</div></div></div></td><td><span class="status ${statusClass(c.status)}">${c.status}</span></td><td>${c.joined}</td><td>${money(c.spent)}</td><td>${actions?`<div class="row-actions"><button data-edit="${c.id}" aria-label="Edit ${escapeHTML(c.name)}">Edit</button><button data-delete="${c.id}" aria-label="Delete ${escapeHTML(c.name)}">Delete</button></div>`:'<span>•••</span>'}</td></tr>`;}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
function renderRecent(){ $('#recentCustomers').innerHTML=customers.slice(0,5).map(c=>customerMarkup(c)).join('');}
function filteredCustomers(){const q=($('#customerSearch')?.value||'').toLowerCase();const status=$('#statusFilter')?.value||'all';const sort=$('#sortCustomers')?.value||'newest';let result=customers.filter(c=>(c.name+' '+c.email).toLowerCase().includes(q)&&(status==='all'||c.status===status));result.sort((a,b)=>sort==='spent'?b.spent-a.spent:sort==='name'?a.name.localeCompare(b.name):sort==='oldest'?a.id-b.id:b.id-a.id);return result;}
function renderCustomers(){const result=filteredCustomers();const pages=Math.max(1,Math.ceil(result.length/pageSize));currentPage=Math.min(currentPage,pages);const visible=result.slice((currentPage-1)*pageSize,currentPage*pageSize);$('#customersTable').innerHTML=visible.length?visible.map(c=>customerMarkup(c,true)).join():'<tr><td colspan="5">No customers match your search.</td></tr>';$('#customerCountLabel').textContent=`Showing ${visible.length} of ${result.length} customers`;$(`#pageLabel`).textContent=`${currentPage} / ${pages}`;$('#prevPage').disabled=currentPage===1;$('#nextPage').disabled=currentPage===pages;$('#customerNavCount').textContent=customers.length;}
function renderOrders(){const q=($('#orderSearch')?.value||'').toLowerCase();const status=$('#orderFilter')?.value||'all';const list=orders.filter(o=>(o.id+' '+o.customer).toLowerCase().includes(q)&&(status==='all'||o.status===status));$('#ordersTable').innerHTML=list.map(o=>`<tr><td><b>${o.id}</b></td><td>${escapeHTML(o.customer)}</td><td>${o.date}</td><td>${money(o.amount)}</td><td><span class="status ${o.status==='Completed'?'status-active':o.status==='Processing'?'status-pending':'status-inactive'}">${o.status}</span></td></tr>`).join('')||'<tr><td colspan="5">No orders found.</td></tr>';}
function renderProducts(){$('#productGrid').innerHTML=products.map((p,i)=>`<article class="panel product-card"><div class="product-art">${p.icon}</div><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.category)}</p><div class="product-price">${money(p.price)}</div><button class="text-btn" data-remove-product="${i}" style="margin-top:13px">Remove product</button></article>`).join('');}
function updateStats(){$('#customersValue').textContent=(2420+customers.length-seedCustomers.length).toLocaleString();$('#customerNavCount').textContent=customers.length;}
function navigate(page){$$('.page').forEach(p=>p.classList.toggle('active',p.id===`page-${page}`));$$('.nav-link[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));const active=$(`.nav-link[data-page="${page}"]`);$('#crumb').textContent=active?active.textContent.trim():page;$('#sidebar').classList.remove('open');if(page==='customers')renderCustomers();if(page==='orders')renderOrders();if(page==='products')renderProducts();}
function openModal(customer=null){$('#customerForm').reset();$('#customerId').value=customer?.id||'';$('#modalTitle').textContent=customer?'Edit customer':'Add customer';if(customer){$('#customerName').value=customer.name;$('#customerEmail').value=customer.email;$('#customerStatus').value=customer.status;$('#customerSpent').value=customer.spent;}$('#modalBackdrop').classList.add('open');$('#customerName').focus();}
function closeModal(){$('#modalBackdrop').classList.remove('open');}
$('#customerForm').addEventListener('submit',event=>{event.preventDefault();const id=Number($('#customerId').value);const record={id:id||Date.now(),name:$('#customerName').value.trim(),email:$('#customerEmail').value.trim(),status:$('#customerStatus').value,spent:Number($('#customerSpent').value),joined:id?(customers.find(c=>c.id===id)?.joined||'Today'):new Date().toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric'})};if(id){customers=customers.map(c=>c.id===id?record:c);toast('Customer updated successfully');}else{customers.unshift(record);toast('Customer added successfully');}save();closeModal();renderAll();navigate('customers');});
function renderAll(){renderRecent();renderCustomers();renderOrders();renderProducts();updateStats();}
$('#customerAddBtn').onclick=()=>openModal();$('#quickAddBtn').onclick=()=>openModal();$('#closeModal').onclick=closeModal;$('#cancelModal').onclick=closeModal;$('#modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal();});
$('#customersTable').addEventListener('click',e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(edit){const customer=customers.find(c=>c.id===Number(edit.dataset.edit));if(customer)openModal(customer);}if(del){const id=Number(del.dataset.delete);const c=customers.find(x=>x.id===id);if(confirm(`Delete ${c?.name||'this customer'}? This cannot be undone.`)){customers=customers.filter(x=>x.id!==id);save();renderAll();toast('Customer deleted');}}});
['customerSearch','statusFilter','sortCustomers'].forEach(id=>$('#'+id).addEventListener('input',()=>{currentPage=1;renderCustomers();}));
$('#prevPage').onclick=()=>{currentPage=Math.max(1,currentPage-1);renderCustomers();};$('#nextPage').onclick=()=>{currentPage++;renderCustomers();};
$('#orderSearch').addEventListener('input',renderOrders);$('#orderFilter').addEventListener('change',renderOrders);
$$('.nav-link[data-page]').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.page)));
$$('[data-goto]').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.goto)));
$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');
function toggleTheme(){document.body.classList.toggle('dark');localStorage.setItem('nova_dark',document.body.classList.contains('dark'));drawChart();}
$('#themeBtn').onclick=toggleTheme;$('#settingsTheme').onclick=toggleTheme;
if(localStorage.getItem('nova_dark')==='true')document.body.classList.add('dark');
$('#notificationBtn').onclick=()=>toast('You are all caught up — no new notifications.');
$('#upgradeBtn').onclick=()=>toast('Plans are coming soon. Thanks for your interest!');
$('#renameWorkspace').onclick=()=>{const name=prompt('Enter a new workspace name:','Studio North');if(name?.trim()){ $('.workspace b').textContent=name.trim();toast('Workspace name updated');}};
$('#resetData').onclick=()=>{if(confirm('Reset all demo data to its original state?')){customers=seedCustomers.map(x=>({...x}));orders=seedOrders.map(x=>({...x}));products=seedProducts.map(x=>({...x}));save();renderAll();toast('Demo data has been reset');}};
$('#addProductBtn').onclick=()=>{const name=prompt('Product name:');if(!name?.trim())return;const price=Number(prompt('Product price in USD:','49.99'));if(!Number.isFinite(price)||price<0){toast('Please enter a valid price');return;}products.unshift({name:name.trim(),category:'New product',price,icon:'◇'});save();renderProducts();toast('Product added');};
$('#productGrid').addEventListener('click',e=>{const btn=e.target.closest('[data-remove-product]');if(btn){products.splice(Number(btn.dataset.removeProduct),1);save();renderProducts();toast('Product removed');}});
function downloadCSV(filename,rows){const csv=rows.map(row=>row.map(value=>`"${String(value??'').replace(/"/g,'""')}"`).join(',')).join('\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);toast('CSV export downloaded');}
function exportCustomers(){downloadCSV('nova-customers.csv',[['Name','Email','Status','Joined','Spent'],...customers.map(c=>[c.name,c.email,c.status,c.joined,c.spent])]);}
$('#exportBtn').onclick=exportCustomers;$('#analyticsExport').onclick=()=>downloadCSV('nova-analytics.csv',[['Metric','Value'],['Revenue','$48,294'],['Customers',customers.length],['Conversion rate','3.62%']]);$('#ordersExport').onclick=()=>downloadCSV('nova-orders.csv',[['Order','Customer','Date','Amount','Status'],...orders.map(o=>[o.id,o.customer,o.date,o.amount,o.status])]);
$$('[data-report]').forEach(btn=>btn.onclick=()=>downloadCSV(btn.dataset.report.toLowerCase().replaceAll(' ','-')+'.csv',[['Report',btn.dataset.report],['Generated',new Date().toLocaleString()],['Customers',customers.length],['Orders',orders.length],['Revenue','$48,294']]));
$('#globalSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){const query=e.target.value.trim();if(!query)return;const found=customers.find(c=>(c.name+' '+c.email).toLowerCase().includes(query.toLowerCase()));if(found){navigate('customers');$('#customerSearch').value=query;renderCustomers();}else{toast(`No customer match for "${query}"`);}}});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#globalSearch').focus();}if(e.key==='Escape')closeModal();});
function drawChart(){const canvas=$('#revenueChart');if(!canvas)return;const rect=canvas.getBoundingClientRect();if(!rect.width)return;const ratio=window.devicePixelRatio||1;canvas.width=rect.width*ratio;canvas.height=185*ratio;const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);const w=rect.width,h=185;const values=chartData;const pad=8;const max=Math.max(...values)*1.15;const points=values.map((v,i)=>({x:pad+i*(w-2*pad)/(values.length-1),y:h-pad-(v/max)*(h-2*pad)}));const dark=document.body.classList.contains('dark');ctx.strokeStyle=dark?'#30364b':'#edf0f6';ctx.lineWidth=1;for(let i=0;i<4;i++){const y=pad+i*(h-2*pad)/3;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}const gradient=ctx.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'rgba(118,87,237,.22)');gradient.addColorStop(1,'rgba(118,87,237,0)');ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.lineTo(points.at(-1).x,h);ctx.lineTo(points[0].x,h);ctx.closePath();ctx.fillStyle=gradient;ctx.fill();ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle='#7657ed';ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.stroke();points.forEach((p,i)=>{if(i===points.length-1){ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fillStyle='#7657ed';ctx.fill();ctx.strokeStyle=dark?'#191e30':'#fff';ctx.lineWidth=2;ctx.stroke();}});}
function setChartRange(){const days=Number($('#chartRange').value);const count=days===7?7:days===30?12:18;chartData=Array.from({length:count},(_,i)=>Math.round(3500+Math.random()*7500+i*150));$('#chartTotal').textContent=money(chartData.reduce((a,b)=>a+b,0));const labels=$('#chartLabels');labels.innerHTML=(days===7?['Dec 02','Dec 03','Dec 04','Dec 05','Dec 06']:days===30?['Nov 09','Nov 16','Nov 23','Nov 30','Dec 08']:['Sep 10','Sep 30','Oct 20','Nov 10','Dec 08']).map(x=>`<span>${x}</span>`).join('');drawChart();}
$('#chartRange').onchange=setChartRange;window.addEventListener('resize',drawChart);
renderAll();setChartRange();

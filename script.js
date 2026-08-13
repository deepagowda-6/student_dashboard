const STORAGE_KEY = "edunova_students_v1";

const $ = (id) => document.getElementById(id);
let students = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

const seedStudents = [
  {id:"1VE23CS001",name:"Ananya Rao",email:"ananya.rao@example.com",phone:"9876543210",department:"CSE",year:"4",cgpa:9.24,status:"Active"},
  {id:"1VE23AI014",name:"Arjun Kumar",email:"arjun.k@example.com",phone:"9876543211",department:"CSE-AI",year:"4",cgpa:8.82,status:"Active"},
  {id:"1VE24IS022",name:"Meera Nair",email:"meera.nair@example.com",phone:"9876543212",department:"ISE",year:"3",cgpa:9.56,status:"Active"},
  {id:"1VE24EC031",name:"Rohan Shetty",email:"rohan.s@example.com",phone:"9876543213",department:"ECE",year:"3",cgpa:7.91,status:"Active"},
  {id:"1VE25CS047",name:"Diya Sharma",email:"diya.sharma@example.com",phone:"9876543214",department:"CSE",year:"2",cgpa:8.35,status:"Active"},
  {id:"1VE25ME053",name:"Kiran Gowda",email:"kiran.g@example.com",phone:"9876543215",department:"ME",year:"2",cgpa:6.88,status:"Inactive"}
];

function saveData(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(students)); }
function escapeHTML(value){
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[ch]));
}
function initials(name){ return name.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase(); }
function showToast(message,type="success"){
  const toast=document.createElement("div");
  toast.className=`toast ${type}`;
  toast.innerHTML=`<span>${type==="success"?"✓":"!"}</span><span>${escapeHTML(message)}</span>`;
  $("toastContainer").appendChild(toast);
  setTimeout(()=>toast.remove(),2800);
}
function getCgpaClass(c){ return c>=9?"excellent":c>=7?"good":"low"; }

function updateDepartmentFilter(){
  const current=$("departmentFilter").value;
  const departments=[...new Set(students.map(s=>s.department))].sort();
  $("departmentFilter").innerHTML='<option value="all">All Departments</option>'+departments.map(d=>`<option value="${escapeHTML(d)}">${escapeHTML(d)}</option>`).join("");
  $("departmentFilter").value=departments.includes(current)?current:"all";
}

function getFiltered(){
  const q=$("searchInput").value.trim().toLowerCase();
  const dep=$("departmentFilter").value;
  const year=$("yearFilter").value;
  const status=$("statusFilter").value;
  const cgpa=$("cgpaFilter").value;
  return students.filter(s=>{
    const matchesSearch=!q || [s.name,s.id,s.email,s.department].some(v=>v.toLowerCase().includes(q));
    const matchesDep=dep==="all"||s.department===dep;
    const matchesYear=year==="all"||s.year===year;
    const matchesStatus=status==="all"||s.status===status;
    const c=Number(s.cgpa);
    const matchesCgpa=cgpa==="all"||(cgpa==="9"&&c>=9)||(cgpa==="8"&&c>=8&&c<9)||(cgpa==="7"&&c>=7&&c<8)||(cgpa==="0"&&c<7);
    return matchesSearch&&matchesDep&&matchesYear&&matchesStatus&&matchesCgpa;
  });
}

function renderTable(){
  const data=getFiltered();
  $("recordBadge").textContent=data.length;
  $("studentTableBody").innerHTML=data.map(s=>`
    <tr>
      <td><div class="student-cell"><div class="avatar">${escapeHTML(initials(s.name))}</div><div><strong>${escapeHTML(s.name)}</strong><small>${escapeHTML(s.email)}</small></div></div></td>
      <td>${escapeHTML(s.id)}</td>
      <td>${escapeHTML(s.department)}</td>
      <td>${s.year} Year</td>
      <td><span class="cgpa ${getCgpaClass(Number(s.cgpa))}">${Number(s.cgpa).toFixed(2)}</span></td>
      <td><span class="status ${s.status.toLowerCase()}">${s.status}</span></td>
      <td><div class="actions"><button class="action-btn" title="Edit" onclick="editStudent('${escapeHTML(s.id)}')">✎</button><button class="action-btn delete" title="Delete" onclick="deleteStudent('${escapeHTML(s.id)}')">⌫</button></div></td>
    </tr>`).join("");
  $("emptyState").classList.toggle("show",data.length===0);
}

function renderStats(){
  const total=students.length, active=students.filter(s=>s.status==="Active").length;
  const avg=total?students.reduce((a,s)=>a+Number(s.cgpa),0)/total:0;
  const deps=[...new Set(students.map(s=>s.department))];
  const counts={}; students.forEach(s=>counts[s.department]=(counts[s.department]||0)+1);
  const top=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
  $("totalStudents").textContent=total;
  $("activeStudents").textContent=active;
  $("averageCgpa").textContent=avg.toFixed(2);
  $("departmentCount").textContent=deps.length;
  $("heroCount").textContent=active;
  $("totalTrend").textContent=total?`${Math.round(active/total*100)}% active records`:"Ready to add records";
  $("topDepartment").textContent=top?`${top[0]} leads with ${top[1]}`:"No departments yet";
  $("cgpaMeterValue").textContent=`${avg.toFixed(2)} / 10`;
  $("cgpaFill").style.width=`${Math.min(avg*10,100)}%`;
  $("insightText").textContent=total?(avg>=9?"Outstanding cohort performance — excellent academic standing.":avg>=8?"Strong overall performance with room to reach excellence.":"Focus on academic support to improve the cohort average."):"Add students to unlock performance insights.";

  const max=Math.max(...Object.values(counts),1);
  $("departmentBars").innerHTML=Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([d,n])=>`
    <div class="bar-row"><span>${escapeHTML(d)}</span><div class="bar-track"><div class="bar-fill" style="width:${n/max*100}%"></div></div><strong>${n}</strong></div>`).join("") || '<p class="insight">No department data yet.</p>';
}
function render(){ updateDepartmentFilter(); renderTable(); renderStats(); }

function openModal(student=null){
  $("modalBackdrop").classList.add("show");
  $("studentForm").reset();
  $("editId").value=student?student.id:"";
  $("modalTitle").textContent=student?"Edit Student":"Add Student";
  $("saveBtn").textContent=student?"Save Changes":"Add Student";
  if(student){
    $("studentId").value=student.id;$("studentName").value=student.name;$("studentEmail").value=student.email;
    $("studentPhone").value=student.phone;$("studentDepartment").value=student.department;$("studentYear").value=student.year;
    $("studentCgpa").value=student.cgpa;$("studentStatus").value=student.status;
    $("studentId").readOnly=true;
  }else $("studentId").readOnly=false;
  setTimeout(()=>$("studentName").focus(),100);
}
function closeModal(){ $("modalBackdrop").classList.remove("show"); }

$("studentForm").addEventListener("submit",e=>{
  e.preventDefault();
  const id=$("studentId").value.trim().toUpperCase();
  const editId=$("editId").value;
  const duplicate=students.some(s=>s.id===id&&s.id!==editId);
  if(duplicate){showToast("Student ID already exists.","error");return;}
  const student={id,name:$("studentName").value.trim(),email:$("studentEmail").value.trim(),phone:$("studentPhone").value.trim(),department:$("studentDepartment").value,year:$("studentYear").value,cgpa:Number($("studentCgpa").value),status:$("studentStatus").value};
  if(editId){ students=students.map(s=>s.id===editId?student:s); showToast("Student updated successfully."); }
  else { students.unshift(student); showToast("Student added successfully."); }
  saveData(); render(); closeModal();
});

window.editStudent=(id)=>{const s=students.find(x=>x.id===id);if(s)openModal(s);};
window.deleteStudent=(id)=>{
  const s=students.find(x=>x.id===id);
  if(!s)return;
  if(confirm(`Delete ${s.name}'s record? This action cannot be undone.`)){
    students=students.filter(x=>x.id!==id);saveData();render();showToast("Student deleted successfully.");
  }
};

$("openModalBtn").onclick=()=>openModal();
$("emptyAddBtn").onclick=()=>openModal();
$("closeModalBtn").onclick=closeModal;
$("cancelBtn").onclick=closeModal;
$("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal();});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape")closeModal();
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("searchInput").focus();}
});

["searchInput","departmentFilter","yearFilter","statusFilter","cgpaFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",renderTable));

$("clearAllBtn").onclick=()=>{
  if(!students.length){showToast("There is no data to clear.","error");return;}
  if(confirm("Clear every student record from localStorage?")){
    students=[];saveData();render();showToast("All student data cleared.");
  }
};

$("exportBtn").onclick=()=>{
  if(!students.length){showToast("Add students before exporting.","error");return;}
  const headers=["Student ID","Name","Email","Phone","Department","Year","CGPA","Status"];
  const rows=students.map(s=>[s.id,s.name,s.email,s.phone,s.department,s.year,s.cgpa,s.status]);
  const csv=[headers,...rows].map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="edunova-students.csv";a.click();URL.revokeObjectURL(a.href);
  showToast("Student data exported as CSV.");
};

$("themeBtn").onclick=()=>{
  document.body.classList.toggle("dark");
  const dark=document.body.classList.contains("dark");
  localStorage.setItem("edunova_theme",dark?"dark":"light");
  $("themeBtn").textContent=dark?"☀":"☾";
};
if(localStorage.getItem("edunova_theme")==="dark"){document.body.classList.add("dark");$("themeBtn").textContent="☀";}

$("menuBtn").onclick=()=>$("sidebar").classList.toggle("open");
document.querySelectorAll(".nav-item[data-section]").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".nav-item[data-section]").forEach(x=>x.classList.remove("active"));btn.classList.add("active");
  if(btn.dataset.section==="students")document.querySelector(".content-card").scrollIntoView({behavior:"smooth"});
  if(btn.dataset.section==="analytics")document.querySelector(".analytics-grid").scrollIntoView({behavior:"smooth"});
  if(window.innerWidth<=800)$("sidebar").classList.remove("open");
}));

// Seed sample records only on the first-ever launch.
if(!localStorage.getItem(STORAGE_KEY)){
  students=seedStudents;
  saveData();
}
render();

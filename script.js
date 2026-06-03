// ==================== DATA DEFAULT & CONFIGURATION ====================
var defaultInv = [
    {kode:'ELK-001',nama:'Smart TV 55" 4K UHD',kategori:'TV',stok:12,harga:8500000,update:'2025-04-12 09:11'},
    {kode:'ELK-002',nama:'Laptop Gaming ROG Strix',kategori:'Laptop',stok:8,harga:22000000,update:'2025-04-11 12:38'},
    {kode:'ELK-003',nama:'iPhone 15 Pro Max 256GB',kategori:'Handphone',stok:25,harga:19500000,update:'2025-04-11 15:40'},
    {kode:'ELK-004',nama:'Soundbar Dolby Atmos',kategori:'Audio',stok:3,harga:4200000,update:'2025-04-10 10:22'},
    {kode:'ELK-005',nama:'Mirrorless Alpha A7 IV',kategori:'Kamera',stok:5,harga:28000000,update:'2025-04-09 14:05'},
    {kode:'ELK-007',nama:'OLED TV 65" C3',kategori:'TV',stok:6,harga:18500000,update:'2025-04-07 11:45'},
    {kode:'ELK-008',nama:'MacBook Pro M3 14"',kategori:'Laptop',stok:10,harga:28500000,update:'2025-04-06 16:20'},
    {kode:'ELK-009',nama:'Galaxy S24 Ultra',kategori:'Handphone',stok:18,harga:17500000,update:'2025-04-05 09:55'},
    {kode:'ELK-010',nama:'Wireless Earbuds Pro 2',kategori:'Audio',stok:2,harga:2800000,update:'2025-04-04 13:10'},
    {kode:'ELK-011',nama:'Action Cam Hero 12',kategori:'Kamera',stok:4,harga:6500000,update:'2025-04-03 10:30'}
];

var defaultTx = [
    {id:1,type:'masuk',kode:'ELK-001',nama:'Smart TV 55" 4K UHD',jumlah:5,tanggal:'2025-04-01 08:00',ket:'Restok supplier',sBefore:7,sAfter:12},
    {id:2,type:'keluar',kode:'ELK-003',nama:'iPhone 15 Pro Max 256GB',jumlah:3,tanggal:'2025-04-02 14:15',ket:'Penjualan',sBefore:28,sAfter:25},
    {id:3,type:'masuk',kode:'ELK-004',nama:'Soundbar Dolby Atmos',jumlah:10,tanggal:'2025-04-03 11:30',ket:'Pengadaan baru',sBefore:3,sAfter:13},
    {id:4,type:'keluar',kode:'ELK-002',nama:'Laptop Gaming ROG Strix',jumlah:2,tanggal:'2025-04-05 16:45',ket:'Kirim cabang',sBefore:10,sAfter:8},
    {id:5,type:'masuk',kode:'ELK-008',nama:'MacBook Pro M3 14"',jumlah:4,tanggal:'2025-04-06 10:20',ket:'Restok resmi',sBefore:6,sAfter:10}
];

var KATS = ['TV','Laptop','Handphone','Audio','Kamera'];
var KAT_C = {'TV':'#dc2626','Laptop':'#2563eb','Handphone':'#d97706','Audio':'#7c3aed','Kamera':'#0891b2'};

var inv = [], tx = [], txId = 100;
var curPage = 1, perPage = 10, curRiwFilter = 'Semua';
var delKode = null, edKode = null, lastAddedKode = null;

// ==================== PERSISTENSI DATA ====================
function load() {
    var s = localStorage.getItem('igData');
    if (s) { 
        var d = JSON.parse(s); 
        inv = d.inv; 
        tx = d.tx; 
        txId = d.txId || 100; 
        inv = inv.filter(function(i){return i.kategori!=='Aksesoris';}); 
        save(); 
    } else { 
        inv = JSON.parse(JSON.stringify(defaultInv)); 
        tx = JSON.parse(JSON.stringify(defaultTx)); 
        txId = 100; 
        save(); 
    }
}

function save() { 
    localStorage.setItem('igData', JSON.stringify({inv:inv,tx:tx,txId:txId})); 
}

// ==================== RESPONSIVE SIDEBAR TOGGLE ====================
function toggleSidebar() {
    var sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('mobile-active');
}

function closeSidebarOnContentClick() {
    var sidebar = document.getElementById('sidebar');
    if(sidebar.classList.contains('mobile-active')) {
        sidebar.classList.remove('mobile-active');
    }
}

// ==================== OTENTIKASI ====================
function doLogin() {
    var u = document.getElementById('loginUser').value.trim(), p = document.getElementById('loginPass').value.trim();
    if (u==='admin'&&p==='admin123') { 
        document.getElementById('loginErr').style.display='none'; 
        document.getElementById('loginPage').classList.remove('active'); 
        document.getElementById('mainPage').classList.add('active'); 
        refreshAll(); 
        toast('Selamat datang, Admin!','ok'); 
    } else { 
        document.getElementById('loginErr').style.display='block'; 
        document.getElementById('loginErrTxt').textContent='Username atau password salah!'; 
        var c=document.getElementById('loginCard'); c.style.animation='none'; c.offsetHeight; c.style.animation='shake .4s ease'; 
    }
}

function doLogout() { 
    document.getElementById('mainPage').classList.remove('active'); 
    document.getElementById('loginPage').classList.add('active'); 
    document.getElementById('loginUser').value=''; 
    document.getElementById('loginPass').value=''; 
    document.getElementById('loginErr').style.display='none'; 
}

document.addEventListener('keydown',function(e){if(e.key==='Enter'&&document.getElementById('loginPage').classList.contains('active'))doLogin();});

// ==================== NAVIGASI SPA ====================
function go(m) {
    document.querySelectorAll('.view').forEach(function(v){v.classList.remove('active-view');});
    document.querySelectorAll('.menu-item').forEach(function(i){i.classList.remove('active');});
    var mi=document.querySelector('.menu-item[data-m="'+m+'"]');if(mi)mi.classList.add('active');
    var map={dashboard:'vDashboard',inventory:'vInventory',masuk:'vMasuk',keluar:'vKeluar',riwayat:'vRiwayat',laporan:'vLaporan'};
    var vid=map[m];if(vid)document.getElementById(vid).classList.add('active-view');
    
    // Tutup sidebar di mobile setelah pilih menu
    document.getElementById('sidebar').classList.remove('mobile-active');

    if(m==='dashboard')renderDash();
    if(m==='inventory')renderInventory();
    if(m==='masuk')renderMasuk();
    if(m==='keluar')renderKeluar();
    if(m==='riwayat')renderRiw();
    if(m==='laporan')renderLap();
}

// ==================== UTILITY FORMATTER ====================
function rp(n){if(n>=1e9)return'Rp '+(n/1e9).toFixed(1)+'M';if(n>=1e6)return'Rp '+(n/1e6).toFixed(1)+'jt';return'Rp '+n.toLocaleString('id-ID');}

function toast(msg,t){var w=document.getElementById('toastWrap'),d=document.createElement('div');d.className='toast t-'+t;var ic={ok:'fa-check-circle',err:'fa-times-circle',info:'fa-info-circle',warn:'fa-exclamation-circle'};d.innerHTML='<i class="fas '+(ic[t]||ic.info)+'"></i> '+msg;w.appendChild(d);setTimeout(function(){if(d.parentNode)d.remove();},3000);}

function nowStr(){
    var d=new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
}

// ==================== DINAMIS DROP-DOWN ====================
function fillSelect(id){
    var s=document.getElementById(id),v=s.value;
    s.innerHTML='<option value="">Pilih barang</option>';
    inv.forEach(function(i){
        s.innerHTML+='<option value="'+i.kode+'">'+i.kode+' - '+i.nama+' (Stok: '+i.stok+' unit)</option>';
    });
    s.value=v;
}

function showInfo(t){
    var kode=document.getElementById(t+'Barang').value,el=document.getElementById(t+'Info');
    if(kode){
        var i=inv.find(function(x){return x.kode===kode;});
        if(i){
            el.style.display='block';
            el.innerHTML='<i class="fas fa-info-circle" style="color:#2563eb;margin-right:4px;"></i>Stok saat ini: <strong>'+i.stok+' unit</strong> · Harga: '+rp(i.harga);
            return;
        }
    }
    el.style.display='none';
}

// ==================== MODAL POP-UP ====================
function openModal(id){ document.getElementById(id).classList.add('show'); }
function closeModal(id){ document.getElementById(id).classList.remove('show'); }

// ==================== VALIDASI INPUT ====================
function setHint(id,msg,ok){var el=document.getElementById(id);if(!el)return;el.textContent=msg;el.className='field-hint '+(ok?'hint-ok':'hint-err');}
function setFieldState(el,ok){if(!el)return;el.classList.remove('valid','invalid');el.classList.add(ok?'valid':'invalid');}

function validateNama(el){var v=el.value.trim();if(!v){setHint('hintNama','Nama wajib diisi',false);setFieldState(el,false);return false;}if(v.length<3){setHint('hintNama','Nama minimal 3 karakter',false);setFieldState(el,false);return false;}setHint('hintNama','',true);setFieldState(el,true);return true;}
function validateKat(el){var v=el.value;if(!v){setHint('hintKat','Pilih kategori',false);setFieldState(el,false);return false;}setHint('hintKat','',true);setFieldState(el,true);return true;}
function validateStok(el){var v=parseInt(el.value);if(isNaN(v)||v<0){setHint('hintStok','Stok harus >= 0',false);setFieldState(el,false);return false;}setHint('hintStok',v+' unit',true);setFieldState(el,true);return true;}
function validateHarga(el){var v=parseInt(el.value);if(isNaN(v)||v<0){setHint('hintHarga','Harga harus >= 0',false);setFieldState(el,false);return false;}setHint('hintHarga',rp(v),true);setFieldState(el,true);return true;}
function validateEditNama(el){var v=el.value.trim();if(!v){setHint('hintEdNama','Nama wajib diisi',false);setFieldState(el,false);return false;}setHint('hintEdNama','',true);setFieldState(el,true);return true;}
function validateEditStok(el){var v=parseInt(el.value);if(isNaN(v)||v<0){setHint('hintEdStok','Stok harus >= 0',false);setFieldState(el,false);return false;}setHint('hintEdStok',v+' unit',true);setFieldState(el,true);return true;}
function validateEditHarga(el){var v=parseInt(el.value);if(isNaN(v)||v<0){setHint('hintEdHarga','Harga harus >= 0',false);setFieldState(el,false);return false;}setHint('hintEdHarga',rp(v),true);setFieldState(el,true);return true;}

function clearAllHints(){document.querySelectorAll('.field-hint').forEach(function(h){h.textContent='';});document.querySelectorAll('.field').forEach(function(f){f.classList.remove('valid','invalid');});}

// ==================== DASHBOARD GRAPHICS ====================
function renderDash() {
    var totalStok=inv.reduce(function(s,i){return s+i.stok;},0);
    var lowCount=inv.filter(function(i){return i.stok<5;}).length;
    var masukCount=tx.filter(function(t){return t.type==='masuk';}).reduce(function(s,t){return s+t.jumlah;},0);
    var keluarCount=tx.filter(function(t){return t.type==='keluar';}).reduce(function(s,t){return s+t.jumlah;},0);

    document.getElementById('dashStats').innerHTML=
        '<div class="stat-box"><div class="stat-icon" style="background:#f3f4f6;color:#333;"><i class="fas fa-cube"></i></div><div class="num">'+inv.length+'</div><div class="txt">Jenis Barang</div></div>'+
        '<div class="stat-box"><div class="stat-icon" style="background:#dbeafe;color:#2563eb;"><i class="fas fa-layer-group"></i></div><div class="num" style="color:#2563eb;">'+totalStok+'<span style="font-size:13px;font-weight:500;"> unit</span></div><div class="txt">Total Stok</div></div>'+
        '<div class="stat-box"><div class="stat-icon" style="background:#dcfce7;color:#16a34a;"><i class="fas fa-arrow-down"></i></div><div class="num" style="color:#16a34a;">'+masukCount+'<span style="font-size:13px;font-weight:500;"> unit</span></div><div class="txt">Barang Masuk</div></div>'+
        '<div class="stat-box"><div class="stat-icon" style="background:#fef3c7;color:#d97706;"><i class="fas fa-arrow-up"></i></div><div class="num" style="color:#d97706;">'+keluarCount+'<span style="font-size:13px;font-weight:500;"> unit</span></div><div class="txt">Barang Keluar</div></div>'+
        '<div class="stat-box"><div class="stat-icon" style="background:#fee2e2;color:#dc2626;"><i class="fas fa-exclamation-triangle"></i></div><div class="num" style="color:#dc2626;">'+lowCount+'</div><div class="txt">Stok Rendah</div></div>';

    var cats={};inv.forEach(function(i){cats[i.kategori]=(cats[i.kategori]||0)+i.stok;});
    var keys=Object.keys(cats);var maxVal=keys.length?Math.max.apply(null,Object.values(cats).concat([1])):1;
    var gh='<div class="grafik-wrap">';
    keys.forEach(function(k){
        var v=cats[k];var barH=Math.max((v/maxVal)*110,4);var color=KAT_C[k]||'#333';
        gh+='<div class="grafik-col"><span class="grafik-val">'+v+'</span><div class="grafik-bar-outer"><div class="grafik-bar" style="height:'+barH+'px;background:'+color+';"></div></div><span class="grafik-lbl">'+k+'</span></div>';
    });
    gh+='</div>';
    document.getElementById('dashChart').innerHTML=keys.length?gh:'<div style="text-align:center;padding:40px 0;color:#aaa;font-size:13px;">Belum ada data</div>';

    var recent=tx.slice().sort(function(a,b){return(b.tanggal||'').localeCompare(a.tanggal||'');}).slice(0,5);
    var act='';
    recent.forEach(function(t){var m=t.type==='masuk';act+='<div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:1px solid #f0f0f0;"><span class="badge '+(m?'bg-green':'bg-yellow')+'" style="width:52px;text-align:center;">'+(m?'Masuk':'Keluar')+'</span><div style="flex:1;min-width:0;"><div style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">'+t.nama+'</div><div style="font-size:11px;color:#aaa;">'+t.tanggal+'</div></div><span style="font-size:13px;font-weight:700;color:'+(m?'#16a34a':'#ea580c')+';">'+(m?'+':'-')+t.jumlah+' unit</span></div>';});
    document.getElementById('dashActivity').innerHTML=act||'<span style="color:#aaa;font-size:13px;">Belum ada aktivitas</span>';
}

// ==================== INVENTARIS MASTER DENGAN ADVANCED FILTER ====================
function renderInventory() {
    var totalStok=inv.reduce(function(s,i){return s+i.stok;},0);
    var totalVal=inv.reduce(function(s,i){return s+i.stok*i.harga;},0);
    document.getElementById('invStats').innerHTML=
        '<div class="stat-box"><div class="stat-icon" style="background:#f3f4f6;color:#333;"><i class="fas fa-cube"></i></div><div class="num">'+inv.length+'</div><div class="txt">Jenis Barang</div></div>'+
        '<div class="stat-box"><div class="stat-icon" style="background:#dbeafe;color:#2563eb;"><i class="fas fa-layer-group"></i></div><div class="num" style="color:#2563eb;">'+totalStok+'<span style="font-size:13px;font-weight:500;"> unit</span></div><div class="txt">Total Stok</div></div>'+
        '<div class="stat-box"><div class="stat-icon" style="background:#fef3c7;color:#d97706;"><i class="fas fa-coins"></i></div><div class="num" style="color:#d97706;font-size:20px;">'+rp(totalVal)+'</div><div class="txt">Nilai Inventaris</div></div>';

    var filterType = document.getElementById('invSearchType').value;
    var q=(document.getElementById('invSearch').value||'').trim().toLowerCase();
    var filtered=inv.slice();

    // Logika Filter Kolom Spesifik Sebelum Pencarian
    if(q) {
        filtered = filtered.filter(function(item) {
            if (filterType === 'kode') {
                return item.kode.toLowerCase().indexOf(q) !== -1;
            } else if (filterType === 'nama') {
                return item.nama.toLowerCase().indexOf(q) !== -1;
            } else if (filterType === 'kategori') {
                return item.kategori.toLowerCase().indexOf(q) !== -1;
            } else {
                // Pilihan 'all' (Semua kolom)
                return item.nama.toLowerCase().indexOf(q) !== -1 || 
                       item.kode.toLowerCase().indexOf(q) !== -1 || 
                       item.kategori.toLowerCase().indexOf(q) !== -1;
            }
        });
    }

    var selVal=document.getElementById('showEntries').value;perPage=selVal==='all'?9999:parseInt(selVal);
    var total=filtered.length;var totalPages=Math.max(1,Math.ceil(total/perPage));if(curPage>totalPages)curPage=totalPages;
    var start=(curPage-1)*perPage;var end=Math.min(start+perPage,total);var pageData=filtered.slice(start,end);

    var tbody=document.getElementById('invBody'),emptyEl=document.getElementById('invEmpty');
    if(!pageData.length){tbody.innerHTML='';emptyEl.style.display='block';}else{
        emptyEl.style.display='none';var h='';
        pageData.forEach(function(item,idx){
            var no=start+idx+1;var sc=item.stok<5?'bg-red':item.stok<10?'bg-yellow':'bg-green';
            var highlight=(item.kode===lastAddedKode)?' row-highlight':'';
            h+='<tr class="'+highlight+'"><td class="th-center">'+no+'</td><td><span style="font-weight:600;">'+item.nama+'</span><br><span style="font-size:11px;color:#999;">'+item.kode+'</span></td><td><span class="badge bg-gray">'+item.kategori+'</span></td><td style="text-align:center;"><span class="badge '+sc+'">'+item.stok+'</span> unit</td><td>'+rp(item.harga)+'</td><td style="color:#888;font-size:12px;">'+(item.update||'-')+'</td><td style="text-align:center;"><button class="aksi-btn aksi-edit" onclick="openEdit(\''+item.kode+'\')"><i class="fas fa-pen" style="margin-right:2px;"></i>Edit</button> <button class="aksi-btn aksi-del" onclick="openDel(\''+item.kode+'\')"><i class="fas fa-trash" style="margin-right:2px;"></i>Hapus</button></td></tr>';
        });
        tbody.innerHTML=h;lastAddedKode=null;
    }
    var footerEl=document.getElementById('invFooter');
    if(!total){footerEl.innerHTML='';}else{footerEl.innerHTML='<span>Menampilkan '+(start+1)+' - '+end+' dari '+total+' data</span><div style="display:flex;gap:4px;align-items:center;"><button class="btn-icon" onclick="changePage(-1)" '+(curPage<=1?'disabled style="opacity:.3;"':'')+'><i class="fas fa-chevron-left"></i></button><span style="font-size:12px;">Hal '+curPage+' / '+totalPages+'</span><button class="btn-icon" onclick="changePage(1)" '+(curPage>=totalPages?'disabled style="opacity:.3;"':'')+'><i class="fas fa-chevron-right"></i></button></div>';}
}

function changePage(dir){curPage+=dir;renderInventory();}
function openAddForm(){document.getElementById('addFormWrap').style.display='block';resetInput();}
function closeAddForm(){document.getElementById('addFormWrap').style.display='none';clearAllHints();}

// Pembuatan ID/Kode Barang Otomatis & Sempurna tanpa Duplikasi
function resetInput(){
    var maxNum = 0;
    inv.forEach(function(item){
        var parts = item.kode.split('-');
        if(parts.length === 2) {
            var num = parseInt(parts[1]);
            if(!isNaN(num) && num > maxNum) maxNum = num;
        }
    });
    var nextId = maxNum + 1;
    document.getElementById('inKode').value = 'ELK-' + String(nextId).padStart(3, '0');
    
    document.getElementById('inNama').value='';
    document.getElementById('inKat').value='';
    document.getElementById('inStok').value='';
    document.getElementById('inHarga').value='';
    clearAllHints();
}

function saveBarang(){
    var kode=document.getElementById('inKode').value.trim().toUpperCase(),nama=document.getElementById('inNama').value.trim(),kat=document.getElementById('inKat').value,stok=parseInt(document.getElementById('inStok').value)||0,harga=parseInt(document.getElementById('inHarga').value)||0;
    if(!nama){toast('Nama wajib diisi!','err');return;}if(!kat){toast('Pilih kategori!','err');return;}
    
    inv.push({kode:kode,nama:nama,kategori:kat,stok:stok,harga:harga,update:nowStr()});
    save();lastAddedKode=kode;toast('"'+nama+'" berhasil ditambahkan!','ok');closeAddForm();curPage=1;renderInventory();
}

function openEdit(kode){
    var i=inv.find(function(x){return x.kode===kode;});if(!i)return;
    edKode=kode;
    document.getElementById('edKode').value=i.kode;
    document.getElementById('edNama').value=i.nama;
    document.getElementById('edKat').value=i.kategori;
    document.getElementById('edStok').value=i.stok;
    document.getElementById('edHarga').value=i.harga;
    ['hintEdNama','hintEdStok','hintEdHarga'].forEach(function(id){var el=document.getElementById(id);if(el)el.textContent='';});
    ['edNama','edStok','edHarga'].forEach(function(id){var el=document.getElementById(id);if(el)el.classList.remove('valid','invalid');});
    openModal('editModal');
}

function saveEdit(){if(!edKode)return;var i=inv.find(function(x){return x.kode===edKode;});if(!i)return;var nama=document.getElementById('edNama').value.trim(),stok=parseInt(document.getElementById('edStok').value),harga=parseInt(document.getElementById('edHarga').value);if(!nama){toast('Nama wajib diisi!','err');return;}if(isNaN(stok)||stok<0){toast('Stok harus >= 0!','err');return;}if(isNaN(harga)||harga<0){toast('Harga harus >= 0!','err');return;}i.nama=nama;i.kategori=document.getElementById('edKat').value;i.stok=stok;i.harga=harga;i.update=nowStr();save();closeModal('editModal');lastAddedKode=edKode;toast('"'+nama+'" berhasil diubah!','ok');edKode=null;refreshAll();}

function openDel(kode){var i=inv.find(function(x){return x.kode===kode;});if(!i)return;delKode=kode;document.getElementById('delName').textContent=i.kode+' - '+i.nama+' ('+i.stok+' unit)';openModal('delModal');}
function confirmDel(){if(!delKode)return;var i=inv.find(function(x){return x.kode===delKode;});var nm=i?i.nama:'';inv=inv.filter(function(x){return x.kode!==delKode;});save();closeModal('delModal');toast('"'+nm+'" dihapus!','info');delKode=null;refreshAll();}

// ==================== TRANSAKSI BARANG MASUK ====================
function renderMasuk(){fillSelect('mBarang');}

function saveMasuk(){
    var kode=document.getElementById('mBarang').value,jumlah=parseInt(document.getElementById('mJumlah').value)||0,ket=document.getElementById('mKet').value.trim();
    if(!kode){toast('Pilih barang!','err');return;}
    if(jumlah<=0){toast('Jumlah harus > 0!','err');return;}
    
    var item=inv.find(function(i){return i.kode===kode;});
    if(!item){toast('Barang tidak ditemukan!','err');return;}
    
    var currentTime = nowStr(); // Mengambil Waktu Saat Ini Secara Real-time
    var before=item.stok;item.stok+=jumlah;item.update=currentTime;
    
    tx.push({id:++txId,type:'masuk',kode:item.kode,nama:item.nama,jumlah:jumlah,tanggal:currentTime,ket:ket,sBefore:before,sAfter:item.stok});
    save();toast('+'+jumlah+' unit '+item.nama+' (stok: '+before+' → '+item.stok+' unit)','ok');document.getElementById('mJumlah').value='';document.getElementById('mKet').value='';document.getElementById('mInfo').style.display='none';fillSelect('mBarang');
}

// ==================== TRANSAKSI BARANG KELUAR ====================
function renderKeluar(){fillSelect('kBarang');}

function saveKeluar(){
    var kode=document.getElementById('kBarang').value,jumlah=parseInt(document.getElementById('kJumlah').value)||0,ket=document.getElementById('kKet').value.trim();
    if(!kode){toast('Pilih barang!','err');return;}
    if(jumlah<=0){toast('Jumlah harus > 0!','err');return;}
    
    var item=inv.find(function(i){return i.kode===kode;});
    if(!item){toast('Barang tidak ditemukan!','err');return;}
    if(item.stok<jumlah){toast('Stok tidak cukup! Tersedia: '+item.stok+' unit','err');return;}
    
    var currentTime = nowStr(); // Mengambil Waktu Saat Ini Secara Real-time
    var before=item.stok;item.stok-=jumlah;item.update=currentTime;
    
    tx.push({id:++txId,type:'keluar',kode:item.kode,nama:item.nama,jumlah:jumlah,tanggal:currentTime,ket:ket,sBefore:before,sAfter:item.stok});
    save();toast('-'+jumlah+' unit '+item.nama+' (stok: '+before+' → '+item.stok+' unit)','warn');document.getElementById('kJumlah').value='';document.getElementById('kKet').value='';document.getElementById('kInfo').style.display='none';fillSelect('kBarang');
}

// ==================== RIWAYAT HISTORI TRANSAKSI ====================
function renderRiw() {
    var masukTx=tx.filter(function(t){return t.type==='masuk';}).sort(function(a,b){return(b.tanggal||'').localeCompare(a.tanggal||'');});
    var keluarTx=tx.filter(function(t){return t.type==='keluar';}).sort(function(a,b){return(b.tanggal||'').localeCompare(a.tanggal||'');});
    var h='';
    
    if(curRiwFilter==='Semua'||curRiwFilter==='masuk'){
        h+='<div class="card" style="margin-bottom:20px;"><div class="card-header"><i class="fas fa-arrow-down" style="color:#16a34a;margin-right:6px;"></i>Riwayat Barang Masuk <span class="badge bg-green" style="margin-left:8px;">'+masukTx.length+' transaksi</span></div><div class="table-wrap"><table><thead><tr><th>Waktu Transaksi</th><th>Kode</th><th>Nama</th><th>Jumlah</th><th>Stok Sebelum</th><th>Stok Sesudah</th><th>Keterangan</th></tr></thead><tbody>';
        if(!masukTx.length){h+='<tr><td colspan="7" class="empty-inline">Belum ada data barang masuk</td></tr>';}else{masukTx.forEach(function(t){h+='<tr><td>'+t.tanggal+'</td><td style="font-weight:600;color:#555;">'+t.kode+'</td><td>'+t.nama+'</td><td style="font-weight:700;color:#16a34a;">+'+t.jumlah+' unit</td><td>'+t.sBefore+' unit</td><td style="font-weight:700;">'+t.sAfter+' unit</td><td style="color:#888;font-size:12px;">'+(t.ket||'-')+'</td></tr>';});}
        h+='</tbody></table></div></div>';
    }
    
    if(curRiwFilter==='Semua'||curRiwFilter==='keluar'){
        h+='<div class="card"><div class="card-header"><i class="fas fa-arrow-up" style="color:#d97706;margin-right:6px;"></i>Riwayat Barang Keluar <span class="badge bg-yellow" style="margin-left:8px;">'+keluarTx.length+' transaksi</span></div><div class="table-wrap"><table><thead><tr><th>Waktu Transaksi</th><th>Kode</th><th>Nama</th><th>Jumlah</th><th>Stok Sebelum</th><th>Stok Sesudah</th><th>Keterangan</th></tr></thead><tbody>';
        if(!keluarTx.length){h+='<tr><td colspan="7" class="empty-inline">Belum ada data barang keluar</td></tr>';}else{keluarTx.forEach(function(t){h+='<tr><td>'+t.tanggal+'</td><td style="font-weight:600;color:#555;">'+t.kode+'</td><td>'+t.nama+'</td><td style="font-weight:700;color:#d97706;">-'+t.jumlah+' unit</td><td>'+t.sBefore+' unit</td><td style="font-weight:700;">'+t.sAfter+' unit</td><td style="color:#888;font-size:12px;">'+(t.ket||'-')+'</td></tr>';});}
        h+='</tbody></table></div></div>';
    }
    document.getElementById('riwContent').innerHTML=h;
}

function filterRiw(t){curRiwFilter=t;document.querySelectorAll('#riwayatChips .chip').forEach(function(c){c.classList.remove('on');});event.target.classList.add('on');renderRiw();}

// ==================== RINGKASAN LAPORAN ====================
function renderLap(){
    var totalStok=inv.reduce(function(s,i){return s+i.stok;},0);var totalVal=inv.reduce(function(s,i){return s+i.stok*i.harga;},0);var masukTot=tx.filter(function(t){return t.type==='masuk';}).reduce(function(s,t){return s+t.jumlah;},0);var keluarTot=tx.filter(function(t){return t.type==='keluar';}).reduce(function(s,t){return s+t.jumlah;},0);var low=inv.filter(function(i){return i.stok<5;});
    var h='<div class="stat-row"><div class="stat-box"><div class="num">'+inv.length+'</div><div class="txt">Jenis Barang</div></div><div class="stat-box"><div class="num" style="color:#2563eb;">'+totalStok+' unit</div><div class="txt">Total Stok</div></div><div class="stat-box"><div class="num" style="color:#16a34a;">'+masukTot+' unit</div><div class="txt">Total Masuk</div></div><div class="stat-box"><div class="num" style="color:#d97706;">'+keluarTot+' unit</div><div class="txt">Total Keluar</div></div></div>';
    h+='<div class="card" style="margin-bottom:14px;"><div class="card-header">Detail Inventaris</div><div class="table-wrap"><table><thead><tr><th>Kode</th><th>Nama</th><th>Kategori</th><th>Stok</th><th>Harga</th><th>Nilai Total</th></tr></thead><tbody>';inv.forEach(function(i){var sc=i.stok<5?'bg-red':i.stok<10?'bg-yellow':'bg-green';h+='<tr><td style="font-weight:600;color:#555;">'+i.kode+'</td><td>'+i.nama+'</td><td>'+i.kategori+'</td><td><span class="badge '+sc+'">'+i.stok+'</span> unit</td><td>'+rp(i.harga)+'</td><td style="font-weight:700;">'+rp(i.stok*i.harga)+'</td></tr>';});h+='</tbody><tfoot><tr style="background:#fafafa;font-weight:700;"><td colspan="5" style="text-align:right;padding:10px 12px;">Total Nilai Inventaris</td><td style="padding:10px 12px;">'+rp(totalVal)+'</td></tr></tfoot></table></div></div>';
    h+='<div class="card"><div class="card-header">Peringatan Stok Rendah ('+low.length+')</div>';if(!low.length){h+='<div style="padding:14px;color:#aaa;font-size:13px;">Semua stok aman.</div>';}else{h+='<div class="table-wrap"><table><thead><tr><th>Kode</th><th>Nama</th><th>Kategori</th><th>Stok</th><th>Status</th></tr></thead><tbody>';low.forEach(function(i){h+='<tr><td style="font-weight:600;color:#555;">'+i.kode+'</td><td>'+i.nama+'</td><td>'+i.kategori+'</td><td style="font-weight:700;color:#dc2626;">'+i.stok+' unit</td><td><span class="badge '+(i.stok===0?'bg-red':'bg-yellow')+'">'+(i.stok===0?'Habis':'Rendah')+'</span></td></tr>';});h+='</tbody></table></div>';}h+='</div>';
    document.getElementById('lapContent').innerHTML=h;
}

function refreshAll(){renderDash();renderInventory();}

// ==================== GLOBAL EVENT LISTENER CONTROL ====================
document.querySelectorAll('.modal-bg').forEach(function(m){
    m.addEventListener('click',function(e){ if(e.target===this) this.classList.remove('show'); });
});

document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){ document.querySelectorAll('.modal-bg.show').forEach(function(m){ m.classList.remove('show'); }); }
});

load();
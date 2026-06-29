const APP_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzQ37Tu3gA1ZiSRsaGrm1Qw5JqL9Tc8GEKPB8Dq0HdTIokkNARiCE68vK4mWW82NipC/exec';

const defaultGifts = [
  { id:'edredom', nome:'Edredom Queen', categoria:'Quarto', descricao:'Para aquecer nossos próximos invernos.', status:'disponivel' },
  { id:'toalhas', nome:'Jogo de Toalhas', categoria:'Banho', descricao:'Para transformar uma casa em lar.', status:'disponivel' },
  { id:'lencol', nome:'Jogo de Lençol Queen', categoria:'Quarto', descricao:'Para noites de descanso e domingos sem pressa.', status:'disponivel' },
  { id:'faqueiro', nome:'Faqueiro', categoria:'Cozinha', descricao:'Porque as melhores conversas acontecem à mesa.', status:'disponivel' },
  { id:'chaleira', nome:'Chaleira Elétrica', categoria:'Cozinha', descricao:'Para cafés, chás e pausas no meio da rotina.', status:'disponivel' },
  { id:'cafeteira', nome:'Cafeteira de Cápsulas', categoria:'Cozinha', descricao:'Para começar muitos cafés da manhã juntos.', status:'disponivel' },
  { id:'tacas', nome:'Taças de Vinho', categoria:'Mesa', descricao:'Para brindar as pequenas conquistas da vida.', status:'disponivel' },
  { id:'garrafa', nome:'Garrafa Térmica', categoria:'Cozinha', descricao:'Para manter o café sempre pronto para receber quem amamos.', status:'disponivel' },
  { id:'travessas', nome:'Travessas de Vidro', categoria:'Cozinha', descricao:'Para servir com carinho as receitas da nossa casa.', status:'disponivel' }
];

const giftGrid = document.getElementById('giftGrid');
const giftStatus = document.getElementById('giftStatus');
const modal = document.getElementById('giftModal');
const modalGiftName = document.getElementById('modalGiftName');
const guestName = document.getElementById('guestName');
const confirmGift = document.getElementById('confirmGift');
const modalMessage = document.getElementById('modalMessage');
let selectedGift = null;
let gifts = [];

function hideIntro(){
  const intro = document.getElementById('intro');
  setTimeout(()=> intro?.classList.add('hide'), 1700);
}

function revealOnScroll(){
  const observer = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold:.12 });
  document.querySelectorAll('.reveal').forEach(el=> observer.observe(el));
}

function emojiForGift(name=''){
  const n = name.toLowerCase();
  if(n.includes('edredom') || n.includes('lençol') || n.includes('lencol')) return '🛏️';
  if(n.includes('toalha')) return '🛁';
  if(n.includes('faqueiro')) return '🍴';
  if(n.includes('chaleira') || n.includes('cafeteira') || n.includes('garrafa')) return '☕';
  if(n.includes('taça') || n.includes('taca')) return '🍷';
  if(n.includes('travessa') || n.includes('assadeira')) return '🍽️';
  if(n.includes('panela')) return '🍲';
  return '🏡';
}

function normalizeGift(item){
  const status = String(item.status || 'disponivel').toLowerCase().trim();
  return {
    id: item.id || item.nome,
    nome: item.nome || 'Presente',
    categoria: item.categoria || '',
    descricao: item.descricao || 'Para fazer parte do nosso novo lar.',
    status,
    reservado_por: item.reservado_por || ''
  };
}

function renderGifts(items){
  gifts = items.map(normalizeGift).filter(g => g.nome && g.id);
  giftGrid.innerHTML = '';

  if(!gifts.length){
    giftStatus.textContent = 'Ainda não há presentes cadastrados.';
    return;
  }

  giftStatus.textContent = '';
  gifts.forEach(gift => {
    const reserved = gift.status === 'reservado';
    const card = document.createElement('article');
    card.className = 'gift-card reveal visible';
    card.innerHTML = `
      <div class="emoji">${emojiForGift(gift.nome)}</div>
      <p class="chapter">${gift.categoria || 'Nosso lar'}</p>
      <h3>${gift.nome}</h3>
      <p>${gift.descricao}</p>
      ${reserved
        ? `<strong class="reserved">Reservado${gift.reservado_por ? ` por ${gift.reservado_por}` : ''}</strong>`
        : `<button class="button" type="button" data-id="${gift.id}">Quero presentear</button>`
      }
    `;
    giftGrid.appendChild(card);
  });

  giftGrid.querySelectorAll('button[data-id]').forEach(button => {
    button.addEventListener('click', () => openGiftModal(button.dataset.id));
  });
}

function loadGiftsJsonp(){
  return new Promise((resolve, reject) => {
    const callbackName = 'rrGiftsCallback_' + Date.now();
    const script = document.createElement('script');
    const sep = APP_SCRIPT_URL.includes('?') ? '&' : '?';
    window[callbackName] = (data) => {
      resolve(Array.isArray(data) ? data : []);
      cleanup();
    };
    function cleanup(){
      delete window[callbackName];
      script.remove();
      clearTimeout(timer);
    }
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('Tempo esgotado ao carregar a lista.'));
    }, 8000);
    script.onerror = () => {
      cleanup();
      reject(new Error('Não foi possível carregar a lista.'));
    };
    script.src = `${APP_SCRIPT_URL}${sep}callback=${callbackName}`;
    document.body.appendChild(script);
  });
}

async function loadGifts(){
  try{
    const data = await loadGiftsJsonp();
    renderGifts(data.length ? data : defaultGifts);
    if(!data.length) giftStatus.textContent = 'Mostrando sugestões iniciais. Assim que a planilha tiver itens, eles aparecerão aqui.';
  }catch(error){
    console.warn(error);
    renderGifts(defaultGifts);
    giftStatus.textContent = 'Mostrando sugestões iniciais. A conexão com a planilha será ajustada se necessário.';
  }
}

function openGiftModal(id){
  selectedGift = gifts.find(g => String(g.id) === String(id));
  if(!selectedGift) return;
  modalGiftName.textContent = selectedGift.nome;
  guestName.value = '';
  modalMessage.textContent = '';
  modal.showModal();
  setTimeout(()=> guestName.focus(), 120);
}

async function reserveGift(){
  if(!selectedGift) return;
  const nome = guestName.value.trim();
  if(!nome){
    modalMessage.textContent = 'Digite seu nome para confirmar.';
    return;
  }
  confirmGift.disabled = true;
  modalMessage.textContent = 'Reservando...';

  try{
    const formData = new FormData();
    formData.append('id', selectedGift.id);
    formData.append('nome', nome);

    await fetch(APP_SCRIPT_URL, { method:'POST', body: formData, mode:'no-cors' });
    modalMessage.textContent = 'Reserva enviada! Atualizando a lista...';
    setTimeout(async () => {
      modal.close();
      confirmGift.disabled = false;
      await loadGifts();
    }, 1500);
  }catch(error){
    console.warn(error);
    modalMessage.textContent = 'Não consegui reservar agora. Tente novamente em instantes.';
    confirmGift.disabled = false;
  }
}

function copyPix(){
  const btn = document.getElementById('copyPix');
  btn?.addEventListener('click', async () => {
    try{
      await navigator.clipboard.writeText('11939260945');
      btn.textContent = 'Chave copiada ♥';
      setTimeout(()=> btn.textContent = '11939260945', 1800);
    }catch{
      btn.textContent = '11939260945';
    }
  });
}

hideIntro();
revealOnScroll();
copyPix();
confirmGift?.addEventListener('click', reserveGift);
loadGifts();

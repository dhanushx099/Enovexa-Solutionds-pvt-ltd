

// SCROLL ANIMATIONS
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if(e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });
document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  nav.style.boxShadow = window.scrollY > 50 ? '0 4px 32px rgba(0,0,0,0.25)' : '0 2px 24px rgba(0,0,0,0.18)';
});

// AI CHAT
let chatOpen = false;
const chatMsgs = document.getElementById('chat-msgs');
function toggleChat() {
  chatOpen = !chatOpen;
  document.getElementById('chat-window').classList.toggle('open', chatOpen);
}
function appendMsg(text, who) {
  const d = document.createElement('div');
  d.className = 'msg ' + who;
  d.textContent = text;
  chatMsgs.appendChild(d);
  chatMsgs.scrollTop = chatMsgs.scrollHeight;
  return d;
}
async function sendMsg() {
  const inp = document.getElementById('chat-in');
  const text = inp.value.trim();
  if (!text) return;
  inp.value = '';
  appendMsg(text, 'user');
  const thinking = appendMsg('✦ Thinking…', 'thinking');
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 300,
        system: `You are the friendly AI assistant for Enovexa Solutions, a premium software and digital marketing company. Be concise, helpful, and professional. 
Key info: 
- Services: Web development, mobile apps, digital marketing, custom software, AI marketing, event management
- Offices: India (+91 84689 00600), USA (+1 904 235 9447), Australia (+61 430 770 205), UAE (+971 50 417 0991)
- Email: info@enovexa.com
- Founded 2018, 150+ clients, 200+ projects, 5-star rated
- Payment via Razorpay on website
Keep responses under 3 sentences.`,
        messages: [{ role: 'user', content: text }]
      })
    });
    const data = await res.json();
    const reply = data.content?.map(c => c.text || '').join('') || "I'm having trouble connecting right now. Please email info@enovexa.com for assistance.";
    thinking.remove();
    appendMsg(reply, 'bot');
  } catch(e) {
    thinking.remove();
    appendMsg("I couldn't connect right now. Please reach us at info@enovexa.com or call +91 84689 00600.", 'bot');
  }
}
function sendQuick(q) {
  document.getElementById('chat-in').value = q;
  sendMsg();
}

// EMPLOYEE PORTAL
function openPortal() {
  document.getElementById('portal-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closePortal() {
  document.getElementById('portal-modal').classList.remove('open');
  document.body.style.overflow = '';
}
function portalLogin() {
  const id = document.getElementById('emp-id').value.trim();
  const pw = document.getElementById('emp-pass').value.trim();
  if (id === 'ENV-001' && pw === 'enovexa') {
    document.getElementById('portal-login-screen').style.display = 'none';
    document.getElementById('portal-dash-screen').classList.add('active');
  } else {
    alert('❌ Invalid credentials.\nDemo: ID = ENV-001 · Password = enovexa');
  }
}
function portalLogout() {
  document.getElementById('portal-login-screen').style.display = 'block';
  document.getElementById('portal-dash-screen').classList.remove('active');
  document.getElementById('emp-id').value = '';
  document.getElementById('emp-pass').value = '';
  closePortal();
}
function switchTab(e, panelId) {
  document.querySelectorAll('.dash-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.dash-panel').forEach(p => p.classList.remove('active'));
  e.target.classList.add('active');
  document.getElementById(panelId).classList.add('active');
}
document.getElementById('portal-modal').addEventListener('click', function(e) {
  if (e.target === this) closePortal();
});

// RAZORPAY PAYMENT
function initiatePayment() {
  const name = document.getElementById('pay-name').value.trim();
  const email = document.getElementById('pay-email').value.trim();
  const amount = parseFloat(document.getElementById('pay-amount').value);
  const inv = document.getElementById('inv-id').value.trim();
  if (!name || !email || !amount || !inv) { alert('⚠️ Please fill in all payment details.'); return; }
  if (amount < 1) { alert('⚠️ Please enter a valid amount.'); return; }
  const options = {
    key: 'rzp_test_YourKeyHere',
    amount: Math.round(amount * 100),
    currency: 'INR',
    name: 'Enovexa Solutions Pvt. Ltd.',
    description: 'Invoice Payment · ' + inv,
    prefill: { name: name, email: email },
    notes: { invoice_id: inv, company: 'Enovexa Solutions' },
    theme: { color: '#1B4332' },
    handler: function(response) {
      alert('✅ Payment Successful!\n\nPayment ID: ' + response.razorpay_payment_id + '\nInvoice: ' + inv + '\nAmount: ₹' + amount + '\n\nA receipt has been sent to ' + email);
    },
    modal: { ondismiss: function() { console.log('Payment modal closed'); } }
  };
  try {
    const rzp = new Razorpay(options);
    rzp.open();
  } catch(e) {
    alert('💳 Payment Demo Mode\n\nIn production, this opens the Razorpay payment gateway.\nPlease configure your Razorpay API key.\n\nEmail us: info@enovexa.com\nRef: Invoice ' + inv);
  }
}

// EMAIL SUBSCRIPTION
function handleSubscribe() {
  const email = document.getElementById('sub-email').value.trim();
  const name = document.getElementById('sub-name').value.trim();
  if (!email) { alert('Please enter your email address.'); return; }
  const service = document.getElementById('sub-service').value;
  const company = document.getElementById('sub-company').value.trim();
  const subscribed = document.getElementById('sub-news').checked;
  console.log('Lead captured:', { name, email, company, service, subscribed });
  alert(`✅ Thank you${name ? ', ' + name : ''}!\n\nYour information has been received. Our team will reach out shortly.\n\n📧 A confirmation has been sent to: ${email}`);
  document.getElementById('sub-name').value = '';
  document.getElementById('sub-email').value = '';
  document.getElementById('sub-company').value = '';
  document.getElementById('sub-service').value = '';
}
(() => {
  "use strict";
  const senses = [
    {id:"vista",name:"Reto de la vista",icon:"👀",tag:"Observa con atención",questions:[
      {visual:"🍎 🍎 🍌 🍎",q:"¿Qué elemento es diferente?",options:["🍎 Manzana","🍌 Plátano","🍐 Pera"],a:"🍌 Plátano",hint:"¡Bien observado! El plátano es diferente."},
      {visual:"⭐ ⭐ 🌙 ⭐",q:"¿Qué figura no pertenece al grupo?",options:["⭐ Estrella","🌙 Luna","☀️ Sol"],a:"🌙 Luna",hint:"¡Exacto! La luna es diferente de las estrellas."},
      {visual:"🔵 🔵 🔴 🔵",q:"¿De qué color es el círculo diferente?",options:["Azul","Rojo","Verde"],a:"Rojo",hint:"¡Eso es! Tus ojos distinguen colores."}
    ]},
    {id:"oido",name:"Reto del oído",icon:"👂",tag:"Escucha y descubre",questions:[
      {visual:"🔔 🎵 🔔",q:"Escucha el tono. ¿Cómo suena?",options:["Agudo","Grave","Silencioso"],a:"Agudo",tone:"high",hint:"¡Muy bien! El sonido agudo se parece al tintineo de una campana."},
      {visual:"🥁 🎶 🥁",q:"Escucha el tono. ¿Cómo suena?",options:["Agudo","Grave","Muy suave"],a:"Grave",tone:"low",hint:"¡Correcto! Un sonido grave se escucha más profundo."},
      {visual:"🐦 🎵 🌳",q:"¿Qué sentido usas para escuchar el canto de un pájaro?",options:["La vista","El oído","El tacto"],a:"El oído",hint:"¡Así es! Los oídos nos permiten escuchar."}
    ]},
    {id:"olfato",name:"Reto del olfato",icon:"👃",tag:"Descubre los aromas",questions:[
      {visual:"🌹 🌷 🌻",q:"¿Qué sentido permite percibir el aroma de las flores?",options:["El oído","La vista","El olfato"],a:"El olfato",hint:"¡Excelente! La nariz nos ayuda a percibir aromas."},
      {visual:"🍊 🍋 🌿",q:"¿Qué parte del cuerpo usamos para oler una naranja?",options:["La nariz","La mano","La oreja"],a:"La nariz",hint:"¡Correcto! La nariz es el órgano del olfato."},
      {visual:"☕ 🌸 🍃",q:"¿Qué sentido ayuda a reconocer el aroma del café?",options:["El gusto","El olfato","La vista"],a:"El olfato",hint:"¡Muy bien! Reconocemos aromas con la nariz."}
    ]},
    {id:"gusto",name:"Reto del gusto",icon:"👅",tag:"Explora los sabores",questions:[
      {visual:"🍋 🍋 🍋",q:"¿Qué sabor caracteriza al limón?",options:["Dulce","Ácido","Salado"],a:"Ácido",hint:"¡Exacto! El limón suele tener un sabor ácido."},
      {visual:"🍯 🍬 🍓",q:"¿Qué sabor relacionamos normalmente con la miel?",options:["Amargo","Dulce","Ácido"],a:"Dulce",hint:"¡Muy bien! La miel tiene un sabor dulce."},
      {visual:"🧂 🥨 🍿",q:"¿Qué sabor tiene la sal?",options:["Salado","Dulce","Ácido"],a:"Salado",hint:"¡Correcto! La sal aporta sabor salado."}
    ]},
    {id:"tacto",name:"Reto del tacto",icon:"✋",tag:"Siente las texturas",questions:[
      {visual:"🧊 ❄️ 🧤",q:"¿Qué sensación percibes al tocar un cubo de hielo?",options:["Calor","Frío","Cosquillas"],a:"Frío",hint:"¡Así es! La piel puede percibir la temperatura."},
      {visual:"🧸 ☁️ 🪶",q:"¿Cómo describirías una almohada suave?",options:["Áspera","Suave","Dura"],a:"Suave",hint:"¡Muy bien! La piel reconoce texturas."},
      {visual:"🪨 🧱 🪵",q:"¿Qué sentido ayuda a notar si una superficie es rugosa?",options:["El tacto","El oído","El olfato"],a:"El tacto",hint:"¡Correcto! La piel percibe texturas."}
    ]}
  ];
  const $ = (id) => document.getElementById(id);
  let score=0, completed=0, filter="todos", audio;
  const shuffle = (arr) => { const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
  function tone(kind) {
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC){$("final-message").textContent="Tu navegador no permite reproducir audio; puedes continuar con el reto.";return;}
    try {
      audio=audio||new AC(); if(audio.state==="suspended") audio.resume();
      const osc=audio.createOscillator(), gain=audio.createGain(), now=audio.currentTime;
      osc.type="sine"; osc.frequency.value=kind==="high"?880:180;
      gain.gain.setValueAtTime(.0001,now); gain.gain.exponentialRampToValueAtTime(.15,now+.04);
      gain.gain.exponentialRampToValueAtTime(.0001,now+.72);
      osc.connect(gain); gain.connect(audio.destination); osc.start(now); osc.stop(now+.75);
    } catch(e) {$("final-message").textContent="No se pudo reproducir el sonido en este navegador.";}
  }
  function update() {
    const pct=Math.round(completed/5*100);
    $("score").textContent=score; $("completed").textContent=`${completed}/5`;
    $("accuracy").textContent=`${completed?Math.round(score/completed*100):0}%`;
    $("progress-label").textContent=`${completed} de 5 retos completados`;
    $("progress-percent").textContent=`${pct}%`; $("progress-fill").style.width=`${pct}%`;
    $("progress-bar").setAttribute("aria-valuenow",completed);
  }
  function answer(card, q, btn) {
    if(card.dataset.done==="yes") return;
    card.dataset.done="yes"; completed++;
    const correct=btn.dataset.answer===q.a, feedback=card.querySelector(".feedback");
    if(correct){score++;feedback.textContent=`🎉 ¡Respuesta correcta! ${q.hint}`;feedback.classList.add("correct");}
    else {feedback.textContent=`💡 ¡Buen intento! La respuesta correcta es: ${q.a}.`;feedback.classList.add("incorrect");}
    card.querySelectorAll(".game-button").forEach(b=>{
      b.disabled=true;
      if(b.dataset.answer===q.a)b.classList.add("answer-correct");
      else if(b===btn&&!correct)b.classList.add("answer-wrong");
    });
    update();
    if(completed===5) $("final-message").textContent=score===5?"🏆 ¡Perfecto! ¡Eres experto en los cinco sentidos!":score>=3?"🌟 ¡Muy bien! Sigue aprendiendo y practicando.":"💪 ¡Buen intento! Vuelve a jugar para aprender más.";
  }
  function render() {
    const grid=$("activities-grid"); grid.innerHTML="";
    senses.forEach(s=>{
      const q=s.current, card=document.createElement("article");
      card.className=`activity-card ${s.id}`; card.dataset.sense=s.id;
      const options=shuffle(q.options);
      card.innerHTML=`<div class="activity-card-head"><span class="activity-icon" aria-hidden="true">${s.icon}</span><div><h3>${s.name}</h3><span class="activity-tag">${s.tag}</span></div></div><p class="activity-prompt">${q.q}</p><div class="activity-visual">${q.visual}</div>${q.tone?'<button class="sound-button" type="button">🔊 Escuchar sonido</button>':""}<p class="question">Elige tu respuesta:</p><div class="answer-list">${options.map(o=>`<button class="game-button" type="button" data-answer="${o.replace(/"/g,"&quot;")}">${o}</button>`).join("")}</div><p class="feedback" role="status" aria-live="polite"></p>`;
      if(q.tone)card.querySelector(".sound-button").addEventListener("click",()=>tone(q.tone));
      card.querySelectorAll(".game-button").forEach(b=>b.addEventListener("click",()=>answer(card,q,b)));
      grid.appendChild(card);
    });
    filterCards(); update();
  }
  function filterCards() {
    document.querySelectorAll(".activity-card").forEach(c=>c.hidden=filter!=="todos"&&c.dataset.sense!==filter);
    document.querySelectorAll(".sense-filter").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===filter)));
  }
  function restart() {
    score=0;completed=0;filter="todos";$("final-message").textContent="";
    senses.forEach(s=>{const choices=s.questions.filter(q=>q!==s.current);s.current=shuffle(choices.length?choices:s.questions)[0];});
    render();
  }
  senses.forEach(s=>s.current=shuffle(s.questions)[0]);
  document.querySelectorAll(".sense-filter").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;filterCards();}));
  $("restart-button").addEventListener("click",restart);
  $("show-all-button").addEventListener("click",()=>{filter="todos";filterCards();});
  render();
})();
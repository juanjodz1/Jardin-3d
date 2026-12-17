const fs=require('fs');
const L=(nombre,significado,tipo,colores,o={})=>Object.assign({tipo,colores,nombre,significado},o);
const JARDIN={semilla:21,plaza:{raiz:523.25,escala:[0,2,4,7,9,12,14,16,19]},
parcelas:[
 {id:'tulipanes',nombre:'Campo de tulipanes',punto:'#ef6fa0',texto:'Franjas de cinco colores y una de muscari azul, como en los campos de Holanda.',raiz:587.33,escala:[0,2,4,5,7,9,11,12,14],
  frases:['Contigo cada día es primavera','Gracias por creer en mí','Eres pura alegría','Tu voz me calma','Siempre vuelvo a ti','Me haces crecer'],
  capas:[{patron:'franjas',paso:.4,items:[
   L('Tulipán rojo','amor declarado','tulipan',['#8e0f1f','#e2343f','#ff9a8f'],{alto:[.34,.5],inclin:.2,hojaAncha:1.6}),
   L('Tulipán rosado','cariño','tulipan',['#9c2a55','#ef6fa0','#ffd0e2'],{alto:[.34,.5],inclin:.2,hojaAncha:1.6}),
   L('Tulipán amarillo','alegría','tulipan',['#c07a04','#f6c52c','#fff0a0'],{alto:[.34,.5],inclin:.2,hojaAncha:1.6}),
   L('Muscari','confianza','muscari'),
   L('Tulipán blanco','paz','tulipan',['#a9b88e','#f6f3ea','#ffffff'],{alto:[.34,.5],inclin:.2,hojaAncha:1.6}),
   L('Tulipán morado','admiración','tulipan',['#3d1a5e','#8b55c9','#d7b8f5'],{alto:[.34,.5],inclin:.2,hojaAncha:1.6})]}]},
 {id:'girasoles',nombre:'Girasoles y lavanda',punto:'#f5b414',texto:'Girasoles más altos que tú mirando hacia el camino, y filas de lavanda delante.',raiz:659.25,escala:[0,2,4,7,9,12,14,16,19],
  frases:['Eres mi sol','Contigo todo brilla','Gracias por tu calma','Me haces sonreír','Tu luz me guía','Qué bonito es verte'],
  capas:[{zona:[-6.3,-.6],patron:'mezcla',paso:.7,items:[L('Girasol','admiración y lealtad','girasol',['#a35d00','#f5b414','#ffe27a'],{alto:[1.3,1.8],cara:'frente',tallo:2.6,hoja:1.6})]},
   {zona:[.2,6.3],patron:'filas',paso:.62,items:[L('Lavanda','serenidad','lavanda')]}]},
 {id:'prado',nombre:'Prado silvestre',punto:'#d8231b',texto:'Amapolas, margaritas, cosmos y anémonas mezcladas como si las hubiera sembrado el viento.',raiz:523.25,escala:[0,2,4,7,9,12,14,16,19],
  frases:['Eres libre y bonita','Tu risa es mi canción','Contigo no hay prisa','Gracias por cada paseo','Eres mi lugar favorito','Todo florece contigo'],
  capas:[{patron:'mezcla',paso:.42,items:[
   L('Amapola','recuerdo','amapola',['#1d0707','#d8231b','#ff6c4f'],{alto:[.32,.55],peso:3,tam:1.2}),
   L('Margarita','inocencia','margarita',['#d9d2c0','#fbfaf6','#ffffff'],{alto:[.25,.42],peso:2.5,tam:1.15}),
   L('Cosmos','armonía','cosmos',['#8a2f6a','#e27ab8','#fad6ec'],{alto:[.42,.65],peso:2,tam:1.15}),
   L('Anémona morada','esperanza','anemona',['#5b2a86','#9f6fd6','#e6d6fb'],{alto:[.25,.38],peso:1.2,tam:1.15})]}]},
 {id:'estanque',nombre:'El estanque',punto:'#4f9fc0',texto:'Lotos sobre el agua, peces koi nadando despacio y lirios en la orilla.',raiz:493.88,escala:[0,2,4,7,9,12,14,16,19],estanque:true,
  frases:['Contigo encuentro paz','Eres mi calma','Gracias por quedarte','Me haces renacer','Tu cariño me sostiene','Respiro mejor a tu lado'],
  capas:[{patron:'agua',n:14,items:[L('Loto rosado','renacer','loto',['#f6dce4','#fbe8ee','#e8709a']),L('Loto blanco','pureza del alma','loto',['#e8eef0','#ffffff','#f6e7b8'])]},
   {patron:'mezcla',paso:.45,items:[L('Lirio','pureza','lirio',['#d66f9a','#fbf1f5','#ffffff'],{alto:[.5,.75],cara:'lado'}),L('Lirio amarillo','alegría tranquila','lirio',['#c07a04','#f6d24c','#fff6c8'],{alto:[.5,.75],cara:'lado'})]}]},
 {id:'rosaleda',nombre:'La rosaleda',punto:'#c0172f',texto:'Rosales de cuatro colores frente a una valla blanca, con peonías y ranúnculos delante.',raiz:523.25,escala:[0,2,4,7,9,12,14,16,19],valla:true,
  frases:['Gracias por cada abrazo','Contigo todo florece','Tu risa es mi lugar favorito','Te quiero más que ayer','Eres mi lugar seguro','Qué suerte tenerte'],
  capas:[{zona:[-6,3.6],patron:'arbustos',paso:1.45,cabezas:10,items:[
   L('Rosa roja','amor','rosa',['#4a0612','#c0172f','#f2667c'],{tam:1.45,peso:2}),L('Rosa rosada','gratitud','rosa',['#7a1f3d','#e0607e','#ffc2cf'],{tam:1.45,peso:1.5}),
   L('Rosa blanca','pureza','rosa',['#c7a39a','#f6e8df','#fffaf6'],{tam:1.45}),L('Rosa amarilla','amistad','rosa',['#b06a00','#f6c040','#fff0b0'],{tam:1.45,peso:.8})]},
   {zona:[4.4,6.3],patron:'mezcla',paso:.5,items:[L('Peonía','romance','peonia',['#b4456a','#f2a0b8','#fde3ea'],{alto:[.3,.45]}),L('Ranúnculo','encanto','ranunculo',['#d27a58','#f6bf9f','#fff0e2'],{alto:[.25,.36]})]}]},
 {id:'tropical',nombre:'Rincón tropical',punto:'#f0573f',texto:'Hojas de costilla de Adán, arbustos de hibisco y orquídeas en flor.',raiz:587.33,escala:[0,3,5,7,10,12,15,17,19],
  frases:['Eres mi verano','Contigo todo es aventura','Me llenas de color','Gracias por tu fuerza','Eres única','Qué bonito es soñar contigo'],
  capas:[{zona:[-6.2,-1.4],patron:'mezcla',paso:1.3,items:[L('Costilla de Adán','abundancia','monstera')]},
   {zona:[-.6,3.8],patron:'arbustos',paso:1.5,cabezas:7,items:[L('Hibisco coral','belleza delicada','hibisco',['#7a0a1c','#f0573f','#ffb08a']),L('Hibisco amarillo','felicidad','hibisco',['#b0300f','#f8c531','#fff1a6']),L('Hibisco rosa','juventud','hibisco',['#8a1a4a','#f07ab0','#ffd0e6'])]},
   {zona:[4.6,6.3],patron:'mezcla',paso:.45,items:[L('Orquídea','belleza y fuerza','orquidea',['#5e1450','#c8459f','#f6bde6','#8a1040'],{alto:[.35,.5],cara:'lado'}),L('Orquídea blanca','elegancia','orquidea',['#c8b8d8','#fbf6ff','#ffffff','#c04a8a'],{alto:[.35,.5],cara:'lado'})]}]},
 {id:'lirios',nombre:'Lirios y hortensias',punto:'#5f87d8',texto:'Hortensias azules, rosas y lilas al fondo, y lirios perfumados junto al camino.',raiz:659.25,escala:[0,2,4,7,9,12,14,16,19],
  frases:['Eres mi luna llena','Gracias por cuidar mis sueños','Brillas aunque no lo notes','Te llevo en el corazón','Contigo no le temo a nada','Eres mi estrella más cercana'],
  capas:[{zona:[-6.1,-.8],patron:'arbustos',paso:1.55,cabezas:4,items:[L('Hortensia azul','gratitud sincera','hortensia',['#cfe2ea','#5f87d8','#b4a3ee']),L('Hortensia rosa','emoción','hortensia',['#f6dce6','#e27aa8','#f2b6d0']),L('Hortensia lila','comprensión','hortensia',['#e6dcf6','#9a7ad8','#c8b4f0'])]},
   {zona:[-.2,6.3],patron:'mezcla',paso:.5,items:[L('Lirio oriental','pureza','lirio',['#d66f9a','#fbf1f5','#ffffff'],{alto:[.5,.8],cara:'lado',peso:2}),L('Lirio atigrado','orgullo y alegría','lirio',['#a8320a','#f2782c','#ffc488'],{alto:[.5,.8],cara:'lado'})]}]},
 {id:'dalias',nombre:'Dalias y camelias',punto:'#d9609a',texto:'Dalias de colores a media altura y arbustos de camelias junto al camino.',raiz:554.37,escala:[0,2,4,7,9,12,14,16,19],
  frases:['Gracias por todo','Eres mi mejor decisión','Contigo todo es más fácil','Tu cariño me abriga','Eres un regalo','Siempre estás ahí'],
  capas:[{zona:[-6.2,-.6],patron:'mezcla',paso:.62,items:[L('Dalia coral','gratitud','dalia',['#9a2e12','#ef7b4a','#ffc29a'],{alto:[.6,.95],cara:'frente'}),L('Dalia fucsia','dignidad','dalia',['#8e2a5a','#d9609a','#ffc8e2'],{alto:[.6,.95],cara:'frente'}),L('Dalia amarilla','alegría compartida','dalia',['#b06a00','#f6c040','#fff0b0'],{alto:[.6,.95],cara:'frente'})]},
   {zona:[.3,6.2],patron:'arbustos',paso:1.45,cabezas:8,items:[L('Camelia roja','admiración','camelia',['#5e0716','#cf2338','#f2737f'],{tam:1.35}),L('Camelia rosa','anhelo','camelia',['#8a2a4a','#f08aa8','#ffd6e2'],{tam:1.35}),L('Camelia blanca','adoración','camelia',['#c8b8b0','#fbf4ee','#ffffff'],{tam:1.35})]}]}
]};
const NOTAS=[
 'Cada color de este campo me recuerda algo tuyo. El rojo, sobre todo.',
 'Los girasoles buscan la luz. Yo, sin darme cuenta, siempre te busco a ti.',
 'Nadie plantó estas flores en orden, y aun así quedaron perfectas. Como los días contigo.',
 'Siéntate un momento y respira. Aquí no hay prisa, y contigo tampoco.',
 'Una rosa por cada vez que me hiciste sonreír. Faltó sitio en el jardín.',
 'Contigo hasta un día gris parece verano.',
 'Si alguna vez dudas de lo que vales, vuelve a leer esta nota.',
 'Gracias por estar, incluso cuando no hacía falta decir nada.'];
JARDIN.parcelas.forEach((p,i)=>p.nota=NOTAS[i]);
JARDIN.invernadero={nombre:'El invernadero secreto',texto:'Un rincón escondido tras el seto: orquídeas raras, magnolias y claveles bajo el cristal.',raiz:587.33,escala:[0,2,4,7,9,12,14,16,19],
 frases:['Gracias por encontrarme','Eres mi secreto más bonito','Contigo todo es mágico','Aquí siempre es primavera','Llegaste hasta aquí','Eres mi rincón favorito'],
 nota:'Llegaste hasta el rincón más escondido. Este jardín también es tuyo: vuelve cuando quieras.',
 items:[L('Orquídea azul','calma profunda','orquidea',['#1f2f7a','#6f86e8','#d6deff','#2a2a8a']),L('Orquídea dorada','fortuna','orquidea',['#8a5a08','#f2c23a','#fff2b8','#b04a10']),
  L('Magnolia','nobleza y dulzura','magnolia',['#a8326b','#f1b9d1','#fff6f8']),L('Clavel rosado','cariño que no se olvida','clavel',['#a0234f','#f27aa3','#ffd6e4'])]};
JARDIN.enlace='https://claude.ai/artifact/RQPwKPLf8STxo3X482NGd8';
const lib=fs.readFileSync(__dirname+'/lib.js','utf8');
let t=fs.readFileSync(__dirname+'/jardin3d_tpl.html','utf8');
const ramoTpl=fs.readFileSync(__dirname+'/template.html','utf8');
t=t.replace('{{CONFIG}}',()=>JSON.stringify(JARDIN,null,1)).replace('{{LIB}}',()=>lib).replace('{{RAMOTPL}}',()=>JSON.stringify(ramoTpl).replace(/<\//g,'<\\/').replace(/<!--/g,'<\\u0021--'));
fs.writeFileSync(__dirname+'/index.html',t);console.log('ok',t.length);

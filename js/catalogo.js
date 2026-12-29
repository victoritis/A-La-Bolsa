// Secciones en el orden en que se recorre el supermercado. Para cambiarlo, mueve las líneas.
window.SECCIONES = {
  'Fruta y verdura': { corto: 'Huerta', clave: 'huerta', palabras: 'manzana,platano,banana,naranja,mandarina,limon,lima,pera,uva,fresa,melon,sandia,kiwi,pina,aguacate,melocoton,ciruela,cereza,arandano,tomate,lechuga,cebolla,cebolleta,ajo,patata,zanahoria,pepino,pimiento,calabacin,calabaza,berenjena,brocoli,coliflor,espinaca,acelga,col,repollo,champinon,seta,puerro,apio,judia verde,perejil,cilantro,albahaca,boniato,fruta,verdura,ensalada' },
  'Carne y pescado': { corto: 'Frescos', clave: 'frescos', palabras: 'pollo,pavo,ternera,cerdo,cordero,lomo,filete,chuleta,costilla,hamburguesa,salchicha,chorizo,jamon,salchichon,fuet,bacon,beicon,panceta,carne,carne picada,pescado,merluza,salmon,bacalao,gamba,langostino,mejillon,almeja,calamar,sepia,pulpo,sardina,dorada,lubina,embutido' },
  'Lácteos y huevos': { corto: 'Lácteos', clave: 'lacteos', palabras: 'leche,yogur,queso,mantequilla,margarina,nata,huevo,cuajada,kefir,natilla,flan,batido' },
  'Panadería': { corto: 'Panadería', clave: 'pan', palabras: 'pan,barra,baguette,bollo,croissant,cruasan,magdalena,madalena,bizcocho,pan de molde,tostada' },
  'Despensa': { corto: 'Despensa', clave: 'despensa', palabras: 'arroz,pasta,macarron,espagueti,fideo,lenteja,garbanzo,alubia,aceite,vinagre,sal,azucar,harina,pan rallado,tomate frito,atun,cereal,galleta,cafe,te,infusion,manzanilla,cacao,chocolate,miel,mermelada,mayonesa,ketchup,mostaza,especia,oregano,pimienta,pimenton,caldo,sopa,aceituna,patatas frita,fruto seco,frutos seco,cacahuete,nuez,nueces,almendra,maiz,levadura,conserva,caramelo' },
  'Bebidas': { corto: 'Bebidas', clave: 'bebidas', palabras: 'agua,zumo,refresco,coca cola,cocacola,cerveza,vino,cava,tonica,gaseosa,hielo' },
  'Congelados': { corto: 'Congelados', clave: 'congelados', palabras: 'congelado,helado,pizza,croqueta,guisante,empanadilla' },
  'Limpieza y hogar': { corto: 'Hogar', clave: 'hogar', palabras: 'detergente,suavizante,lejia,lavavajillas,fregasuelos,limpiacristales,estropajo,bayeta,escoba,fregona,bolsas de basura,bolsa de basura,papel de cocina,papel de aluminio,servilleta,film,pila,bombilla' },
  'Higiene': { corto: 'Higiene', clave: 'higiene', palabras: 'papel higienico,champu,gel,jabon,desodorante,pasta de dientes,cepillo de dientes,compresa,tampon,panal,toallita,crema,maquinilla,panuelo' },
  'Otros': { corto: 'Otros', clave: 'otros', palabras: '' },
};

window.Catalogo = (() => {
  const normalizar = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();

  // Busca la palabra clave que aparece antes en el nombre; a igual posición, gana la más larga.
  const buscador = tabla => {
    const claves = Object.entries(tabla).flatMap(([valor, { palabras }]) =>
      palabras.split(',').filter(Boolean).map(p => ({ valor, largo: p.length, re: new RegExp(`[^a-z]${p}(s|es)?[^a-z]`) })));
    const vistos = new Map();
    return nombre => {
      const n = ` ${normalizar(nombre)} `;
      if (!vistos.has(n)) {
        let mejor = null;
        for (const c of claves) {
          const pos = n.search(c.re);
          if (pos >= 0 && (!mejor || pos < mejor.pos || (pos === mejor.pos && c.largo > mejor.largo))) mejor = { ...c, pos };
        }
        vistos.set(n, mejor && mejor.valor);
      }
      return vistos.get(n);
    };
  };
  const buscarSeccion = buscador(SECCIONES);
  const ilustracion = buscador(ILUSTRACIONES);
  const seccion = nombre => buscarSeccion(nombre) || 'Otros';

  // «2 kg patatas» → { name: 'Patatas', qty: '2 kg' }; «leche x6» → { name: 'Leche', qty: '6' }
  const interpretar = texto => {
    let t = texto.replace(/\s+/g, ' ').trim(), qty = '', m;
    if ((m = t.match(/^(\d+(?:[.,/]\d+)?)(?:\s*(kilos?|kg|gramos|gr|g|litros?|l|ml|cl|paquetes?|botes?|latas?|botellas?|cajas?|bolsas?|docenas?|packs?|bricks?|barras?))?\s+(?:de\s+)?(\D.*)$/i))) {
      qty = m[1] + (m[2] ? ' ' + m[2] : ''); t = m[3];
    } else if ((m = t.match(/^(.+?)\s+x\s?(\d+)$/i))) { t = m[1]; qty = m[2]; }
    return t ? { name: t[0].toUpperCase() + t.slice(1), qty } : null;
  };

  // Suma o resta un paso a la cantidad. Devuelve null si no se puede (texto libre o ya en el mínimo).
  const cambiarCantidad = (qty, sentido) => {
    const m = String(qty || '1').match(/^(\d+(?:[.,]\d+)?)\s*(\D*)$/);
    if (!m) return null;
    const unidad = m[2].trim(), u = normalizar(unidad);
    const paso = /^(kg|kilos?|l|litros?)$/.test(u) ? 0.5 : /^(g|gr|gramos|ml)$/.test(u) ? 100 : u === 'cl' ? 10 : 1;
    const n = Math.round((parseFloat(m[1].replace(',', '.')) + sentido * paso) * 100) / 100;
    if (n <= 0) return null;
    return unidad ? `${String(n).replace('.', ',')} ${unidad}` : n === 1 ? '' : String(n).replace('.', ',');
  };

  return { normalizar, seccion, ilustracion, interpretar, cambiarCantidad };
})();

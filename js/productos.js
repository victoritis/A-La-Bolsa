// Diccionario de productos por grupo: sirve para dar sección e imagen a lo que se escribe. No se muestra ni se sugiere.
// Base: categorías de Open Food Facts (openfoodfacts.org), licencia ODbL 1.0, limpiadas y ampliadas a mano.
window.PRODUCTOS = {
  fruta: `
    Plátanos; Manzanas; Naranjas; Mandarinas; Limones; Peras; Uvas; Fresas; Fresones; Melón; Sandía; Kiwis; Piña; Aguacates; Melocotones; Nectarinas;
    Ciruelas; Cerezas; Mango; Arándanos; Frambuesas; Moras; Higos; Brevas; Granadas; Caquis; Papaya; Coco; Limas; Pomelos; Albaricoques; Paraguayos;
    Chirimoya; Nísperos; Dátiles; Manzanas golden; Manzanas reineta; Manzanas verdes; Peras conferencia; Peras ercolinas; Naranjas de zumo; Naranjas de
    mesa; Clementinas; Melón piel de sapo; Uvas sin pepitas; Plátano macho; Maracuyá; Pitahaya; Grosellas; Membrillo; Picotas; Fruta cortada; Fruta para
    batidos; Macedonia de frutas; Kumquat; Lichis; Guayabas; Carambola; Tamarindo; Fruta; Aguacates Hass; Arándanos azules; Arándanos rojos; Dátiles con
    hueso; Endrinas; Frutas del bosque; Kiwi Gold; Manzanas Fuji; Manzanas Gala; Manzanas Golden Delicious; Manzanas Granny Smith; Manzanas Red Delicious;
    Melones Galia; Platerinas; Uvas blancas; Uvas negras`,
  verdura: `
    Tomates; Patatas; Cebollas; Ajos; Lechuga; Zanahorias; Pepinos; Pimientos rojos; Pimientos verdes; Pimientos amarillos; Calabacín; Berenjenas;
    Calabaza; Brócoli; Coliflor; Espinacas; Acelgas; Judías verdes; Puerros; Apio; Champiñones; Setas; Alcachofas; Espárragos verdes; Espárragos
    trigueros; Repollo; Col; Lombarda; Coles de Bruselas; Remolacha; Rábanos; Nabos; Chirivía; Boniatos; Batata; Yuca; Cebolletas; Cebollas moradas;
    Cebollas dulces; Chalotas; Cebollino; Perejil; Cilantro; Albahaca; Hierbabuena; Menta fresca; Jengibre; Rúcula; Canónigos; Escarola; Endibias;
    Cogollos; Lechuga iceberg; Lechuga romana; Brotes tiernos; Ensalada en bolsa; Mezcla de ensalada; Berros; Kale; Hinojo; Tomates cherry; Tomates pera;
    Tomates de rama; Tomates para ensalada; Tomates rosas; Tomates raf; Pimientos de padrón; Pimientos italianos; Guindillas; Patatas para freír; Patatas
    para cocer; Patatas nuevas; Patatas para guarnición; Verduras para caldo; Verduras para sofrito; Verduras para wok; Mazorcas de maíz; Guisantes
    frescos; Habas; Tirabeques; Edamame; Setas shiitake; Boletus; Níscalos; Portobello; Calabacín redondo; Pak choi; Col china; Romanesco; Cardo; Borraja;
    Grelos; Ajetes; Brotes de soja; Verdura; Plantas aromáticas; Ajo morado; Ajos tiernos; Calabazas Butternut; Cebolla caramelizada; Cebollas fritas;
    Cebolletas tiernas; Champiñones laminados; Corazones de alcachofas; Espárragos; Espárragos morados; Guisantes; Guisantes verdes; Pimientos; Pimientos
    rellenos; Rábanos blancos; Rábanos rojos; Setas de cardo; Tomates pelados; Zanahorias ralladas`,
  carne: `
    Pechugas de pollo; Muslos de pollo; Contramuslos de pollo; Alitas de pollo; Pollo entero; Pollo troceado; Carne picada; Carne picada de ternera; Carne
    picada mixta; Carne picada de cerdo; Carne picada de pollo; Filetes de ternera; Filetes de pollo; Filetes de lomo; Filetes de pavo; Lomo de cerdo;
    Lomo adobado; Cinta de lomo; Chuletas de cerdo; Chuletas de cordero; Chuletón; Entrecot; Solomillo de cerdo; Solomillo de ternera; Solomillo de pollo;
    Solomillo de pavo; Secreto ibérico; Presa ibérica; Pluma ibérica; Costillas de cerdo; Costillas adobadas; Panceta; Carrilleras; Codillo; Morcillo;
    Ragú de ternera; Carne para guisar; Ternera para guisar; Redondo de ternera; Aguja de ternera; Hígado; Callos; Rabo de toro; Huesos para caldo; Hueso
    de jamón; Carcasas de pollo; Pavo; Pechuga de pavo; Muslos de pavo; Conejo; Codornices; Pato; Magret de pato; Cordero; Pierna de cordero; Paletilla de
    cordero; Cochinillo; Hamburguesas; Hamburguesas de ternera; Hamburguesas de pollo; Hamburguesas de pavo; Albóndigas; Pinchos morunos; Brochetas de
    pollo; Salchichas frescas; Longaniza fresca; Chistorra; Chorizo fresco; Morcilla; Butifarra; Lacón; San Jacobos; Flamenquines; Nuggets de pollo; Pollo
    empanado; Escalopes; Carne; Carne de ternera; Carne de cerdo; Carne de cordero; Pollo; Ternera; Cerdo; Carne de conejo; Carne de vaca; Filetes de
    carne picada; Hamburguesas de pescado; Hamburguesas dobles con queso; Lengua de ternera; Pechugas de pato; Pinchos de pollo`,
  embutido: `
    Jamón serrano; Jamón ibérico; Jamón cocido; Jamón york; Pechuga de pavo en lonchas; Pechuga de pollo en lonchas; Fiambre de pavo; Chorizo; Chorizo
    para guisar; Chorizo ibérico; Salchichón; Lomo embuchado; Fuet; Longaniza; Mortadela; Mortadela con aceitunas; Chopped; Salami; Pepperoni; Sobrasada;
    Cecina; Mojama; Bacon; Bacon en tiras; Taquitos de jamón; Taquitos de bacon; Virutas de jamón; Paleta ibérica; Cabeza de jabalí; Salchichas;
    Salchichas de Frankfurt; Salchichas de pavo; Salchichas de pollo; Paté; Paté de hígado; Foie gras; Embutido; Fiambre; Butifarra cocida; Pavo braseado;
    Panceta curada; Tocino; Morcón; Espetec; Lonchas de pavo; Lonchas de jamón; Fiambre de pechuga de pavo; Fiambre de pechuga de pollo; Jamón; Jamón
    ibérico de bellota; Jamón ibérico de cebo; Paté de cerdo; Paté de hígado de cerdo; Paté de pato; Paté de salmón; Paté vegetal; Salchichas ahumadas;
    Salchichas bockwurst; Salchichas cocktail; Salchichas de ternera`,
  pescado: `
    Merluza; Salmón; Bacalao; Atún fresco; Dorada; Lubina; Sardinas; Boquerones; Caballa; Trucha; Rape; Lenguado; Gallo; Emperador; Pez espada; Rodaballo;
    Bonito; Perca; Panga; Cazón; Rosada; Mero; Raya; Congrio; Jureles; Salmonetes; Lomos de merluza; Filetes de merluza; Lomos de salmón; Lomos de
    bacalao; Rodajas de merluza; Bacalao desalado; Bacalao desmigado; Salmón ahumado; Trucha ahumada; Bacalao ahumado; Gambas; Gambas peladas; Gambón;
    Langostinos; Langostinos cocidos; Cigalas; Carabineros; Camarones; Bogavante; Langosta; Cangrejo; Buey de mar; Centollo; Nécoras; Percebes;
    Mejillones; Almejas; Berberechos; Chirlas; Navajas; Vieiras; Zamburiñas; Ostras; Calamares; Anillas de calamar; Chipirones; Sepia; Pulpo; Pulpo
    cocido; Pota; Surimi; Palitos de cangrejo; Gulas; Anguriñas; Huevas; Caviar; Marisco; Pescado; Boquerones en vinagre; Fumet de pescado; Algas nori;
    Algas wakame; Algas kombu; Arenques; Bacalao salado; Filetes de anchoa; Filetes de atún; Filetes de bacalao; Filetes de caballa; Filetes de pescado;
    Filetes de salmón; Filetes de sardinas; Pescado ahumado; Pescado empanado; Varitas de pescado`,
  huevos: `
    Huevos; Huevos camperos; Huevos ecológicos; Huevos de codorniz; Claras de huevo; Huevos cocidos; Huevos L; Huevos XL; Huevos M`,
  leche: `
    Leche; Leche entera; Leche semidesnatada; Leche desnatada; Leche sin lactosa; Leche fresca; Leche de cabra; Leche de oveja; Leche condensada; Leche
    evaporada; Leche en polvo; Leche con calcio; Leche proteica; Leche de almendras; Leche de coco; Bebida de avena; Bebida de soja; Bebida de almendras;
    Bebida de arroz; Bebida de coco; Bebida de avellanas; Batidos; Batido de chocolate; Batido de fresa; Batido de vainilla; Batido de proteínas;
    Horchata; Mantequilla; Mantequilla sin sal; Mantequilla con sal; Margarina; Nata para cocinar; Nata para montar; Nata montada; Nata agria; Crème
    fraîche; Kéfir; Leche fermentada; Bebida de arroz con vainilla; Bebida de soja con café; Bebida de soja con vainilla; Margarina con sal; Margarina sin
    sal; Nata; Nata sin lactosa`,
  yogur: `
    Yogures; Yogures naturales; Yogur griego; Yogures de fresa; Yogures de limón; Yogures de frutas; Yogures de coco; Yogures de vainilla; Yogures
    desnatados; Yogures sin lactosa; Yogures de soja; Yogures proteicos; Yogures bífidus; Yogures para niños; Yogur líquido; Yogur bebible; Skyr;
    Natillas; Natillas de chocolate; Natillas de vainilla; Flan; Flan de huevo; Flan de vainilla; Cuajada; Arroz con leche; Crema catalana; Mousse de
    chocolate; Mousse de limón; Gelatina; Panna cotta; Copa de chocolate y nata; Pudin; Pudin proteico; Petit suisse; Postres lácteos; Postres de soja;
    Tiramisú; Natillas con galleta; Postre de chocolate; Postre lácteo con chocolate; Yogures bajos en grasa; Yogures con albaricoque; Yogures con
    arándanos; Yogures con cereales; Yogures con frambuesa; Yogures con mango; Yogures con manzana; Yogures con melocotón; Yogures con miel; Yogures con
    pera; Yogures con piña; Yogures con plátano; Yogures con trozos de chocolate; Yogures de caramelo; Yogures de leche de almendras; Yogures de leche de
    cabra; Yogures de leche de oveja; Yogures de leche entera; Yogures de soja con albaricoque; Yogures de soja con arándanos; Yogures de soja con
    cerezas; Yogures de soja con frambuesa; Yogures de soja con fresa; Yogures de soja con frutas; Yogures de soja con limón; Yogures de soja con
    melocotón; Yogures de soja con plátano; Yogures de soja naturales; Yogures estilo griego; Yogures para beber; Yogures vegetales`,
  queso: `
    Queso; Queso rallado; Queso en lonchas; Queso fresco; Queso de Burgos; Queso de untar; Queso crema; Queso curado; Queso semicurado; Queso tierno;
    Queso manchego; Queso de cabra; Rulo de cabra; Queso de oveja; Queso azul; Queso brie; Queso camembert; Queso cheddar; Queso emmental; Queso gouda;
    Queso edam; Queso havarti; Queso gruyer; Queso parmesano; Queso grana padano; Queso pecorino; Queso provolone; Queso roquefort; Queso cabrales; Queso
    gorgonzola; Queso de tetilla; Queso Idiazábal; Queso feta; Queso halloumi; Queso ricotta; Queso cottage; Queso batido; Queso mascarpone; Queso quark;
    Queso en porciones; Queso para fundir; Queso para pizza; Queso para sándwich; Queso light; Queso sin lactosa; Queso vegano; Queso ahumado; Mozzarella;
    Mozzarella rallada; Mozzarella fresca; Burrata; Requesón; Tranchetes; Quesitos; Tabla de quesos; Queso raclette; Queso fresco batido; Palitos de
    mozzarella; Queso oveja viejo; Queso vegetal`,
  pan: `
    Pan; Pan de molde; Pan de molde integral; Pan de molde sin corteza; Barra de pan; Baguette; Pan integral; Pan de hogaza; Pan de pueblo; Pan de
    centeno; Pan de espelta; Pan de semillas; Pan de cereales; Pan de masa madre; Pan sin gluten; Pan sin sal; Pan de hamburguesa; Pan de perrito; Pan de
    pita; Pan de payés; Pan de cristal; Pan de leche; Pan brioche; Pan precocido; Pan rallado; Pan tostado; Pan rústico; Pan de ajo; Pan de maíz; Pan
    naan; Chapata; Mollete; Panecillos; Panecillos integrales; Bollitos de pan; Tostadas; Biscotes; Picos; Picos integrales; Regañás; Colines; Picatostes;
    Tortillas de trigo; Tortillas de maíz; Fajitas; Wraps; Bagels; Focaccia; Pan bao; Panko; Pan ácimo; Obleas; Pan blanco; Pan de molde con cereales; Pan
    de nueces; Panecillos tostados; Pitas`,
  bolleria: `
    Croissants; Magdalenas; Bizcocho; Donuts; Napolitanas; Napolitanas de chocolate; Ensaimadas; Palmeras; Palmeras de chocolate; Sobaos; Valencianas;
    Bollos; Brioche; Muffins; Gofres; Tortitas; Crepes; Churros; Porras; Tarta; Tarta de queso; Tarta de chocolate; Tarta de manzana; Tarta de cumpleaños;
    Tarta de Santiago; Tarta helada; Pasteles; Pastas de té; Brazo de gitano; Milhojas; Hojaldres; Berlinas; Caracolas; Cañas de chocolate; Conchas de
    chocolate; Roscón de Reyes; Rosquillas; Torrijas; Pestiños; Buñuelos; Plum cake; Brownie; Coca; Bollería; Galletas caseras; Panettone; Cupcakes;
    Macarons; Profiteroles; Tortas de aceite; Mantecadas; Empiñonados; Bocaditos de nata; Amaretti; Croissants de chocolate; Croissants de jamón;
    Croissants de jamón y queso; Croissants de mantequilla; Dorayaki; Lenguas de gato; Macarons de coco; Magdalenas de chocolate; Pastel de chocolate
    fundido; Pasteles de chocolate; Pasteles de manzana; Rosquillas fritas; Tarta de almendra; Tarta de frambuesa; Tarta de frutas; Tarta de limón; Tarta
    de nuez pecana; Tarta de reyes; Tarta de zanahoria; Tarta salada; Tartaleta de arándanos; Tartaleta de limón; Tiramisú de café; Tiramisú de chocolate;
    Tiramisú de frutas; Torta sevillana`,
  cafe: `
    Café; Café molido; Café en grano; Café natural; Café mezcla; Café torrefacto; Café descafeinado; Café soluble; Café soluble descafeinado; Cápsulas de
    café; Cápsulas de café descafeinado; Café con leche; Café frío; Capuchino; Té; Té verde; Té negro; Té rojo; Té blanco; Té con limón; Té chai; Té
    matcha; Té helado; Infusiones; Manzanilla; Poleo menta; Tila; Menta poleo; Rooibos; Infusión digestiva; Infusión relajante; Cacao en polvo; Cacao
    puro; Cacao soluble; Chocolate a la taza; Filtros de café; Leche para café; Achicoria; Valeriana; Hibisco; Té kombucha; Infusiones con frutas; Té con
    hierbabuena; Té de vainilla; Té descafeinado; Té verde con menta`,
  desayuno: `
    Cereales; Cereales de chocolate; Cereales de maíz; Cereales integrales; Cereales con miel; Copos de avena; Copos de maíz; Avena; Salvado de avena;
    Muesli; Granola; Arroz inflado; Mermelada; Mermelada de fresa; Mermelada de melocotón; Mermelada de albaricoque; Mermelada de ciruela; Mermelada de
    naranja; Mermelada de frambuesa; Mermelada de arándanos; Mermelada sin azúcar; Miel; Miel de romero; Miel de azahar; Crema de cacao; Crema de cacao y
    avellanas; Crema de cacahuete; Crema de almendras; Dulce de leche; Dulce de membrillo; Azúcar; Azúcar blanco; Azúcar moreno; Azúcar de caña; Azúcar
    glas; Azúcar avainillado; Azucarillos; Panela; Edulcorante; Sacarina; Estevia; Eritritol; Sirope de arce; Sirope de agave; Sirope de chocolate; Sirope
    de caramelo; Caramelo líquido; Barritas de cereales; Barritas energéticas; Barritas de proteínas; Compota de manzana; Tortitas de arroz; Tortitas de
    maíz; Tortitas de avena; Azúcar de coco; Barritas; Barritas de anacardos; Barritas de cacahuetes; Barritas de cereales con chocolate; Barritas de
    cereales y fruta; Barritas de chocolate; Cabello de ángel; Cereales con caramelo; Cereales con frutas; Cereales rellenos; Compota; Compota de fresa;
    Compota de mango; Confitura; Confitura de albaricoque; Copos de arroz; Crema de anacardos; Crema de avellana; Crema de castañas; Crema de chocolate;
    Crema de limón; Crema de nueces; Crema de pistachos; Dulce de ciruela; Dulce de manzana; Dulce de melocotón; Granadina; Mermelada de cereza; Mermelada
    de higos; Mermelada de limón; Mermelada de mango; Mermelada de manzana; Mermelada de peras; Mermelada de piña; Mermelada de uvas; Mermelada
    multifruta; Obleas de arroz; Polen; Sirope de arroz; Sirope de fresa; Sirope de limón; Sirope de maíz; Sirope de mango; Sirope de melocotón; Sirope de
    menta; Tortitas de arroz integral; Tortitas de cereales`,
  dulce: `
    Galletas; Galletas María; Galletas de chocolate; Galletas integrales; Galletas de avena; Galletas rellenas; Galletas sin azúcar; Galletas sin gluten;
    Galletas de mantequilla; Galletas saladas; Galletas de dinosaurio; Barquillos; Chocolate; Chocolate negro; Chocolate con leche; Chocolate blanco;
    Chocolate con almendras; Chocolate con avellanas; Chocolate sin azúcar; Chocolate para fundir; Chocolate para postres; Pepitas de chocolate;
    Chocolatinas; Bombones; Trufas de chocolate; Huevos de chocolate; Monedas de chocolate; Caramelos; Caramelos sin azúcar; Caramelos para la tos;
    Chicles; Gominolas; Golosinas; Chucherías; Regaliz; Piruletas; Nubes; Turrón; Turrón de Jijona; Turrón de Alicante; Turrón de chocolate; Turrón de
    yema; Mazapán; Polvorones; Mantecados; Roscos de vino; Peladillas; Fruta escarchada; Melocotón en almíbar; Piña en almíbar; Cerezas en almíbar; Fideos
    de chocolate; Virutas de colores; Colorante alimentario; Esencia de vainilla; Cobertura de chocolate; Flan en polvo; Gelatina en polvo; Albaricoques
    en almíbar; Alfajores; Almendras garrapiñadas; Almendras recubiertas de chocolate; Avellanas garrapiñadas; Cacahuetes garrapiñados; Castañas en
    almíbar; Chocolate con leche y almendras; Chocolate con leche y avellanas; Chocolate negro con almendras; Chocolate negro con avellanas; Chocolate
    negro con jengibre; Chocolate negro con naranja; Chocolate negro con pistachos; Chocolate negro con sal; Chocolate negro extra fino; Chocolate
    relleno; Cookies; Cookies con chocolate; Ensaladas de frutas en almíbar; Frutas confitadas; Frutas en almíbar; Galletas con nueces; Galletas
    crujientes; Galletas de chocolate blanco; Galletas de chocolate con leche; Galletas de frutas; Galletas rellenas de fruta; Huevos de chocolate
    rellenos; Ositos de gominola; Pan de higos; Pasas recubiertas de chocolate; Peras en almíbar; Turrón blando de almendras; Turrón de almendras; Turrón
    de coco; Turrón de guirlache; Turrón de nata y nueces; Turrón de yema tostada; Turrón duro de almendras`,
  aperitivo: `
    Patatas fritas; Patatas fritas onduladas; Patatas fritas jamón; Patatas fritas light; Nachos; Doritos; Ganchitos; Gusanitos; Cortezas de cerdo;
    Palomitas; Palomitas para microondas; Maíz tostado; Kikos; Pipas; Pipas de girasol; Pipas de calabaza; Pipas peladas; Frutos secos; Frutos secos
    variados; Almendras; Almendras crudas; Almendras tostadas; Almendras fritas; Almendra molida; Almendra laminada; Nueces; Nueces peladas; Avellanas;
    Anacardos; Pistachos; Cacahuetes; Cacahuetes salados; Cacahuetes con miel; Piñones; Nueces de macadamia; Nueces pecanas; Nueces de Brasil; Castañas;
    Pasas; Ciruelas pasas; Orejones; Higos secos; Dátiles sin hueso; Arándanos secos; Fruta deshidratada; Coco rallado; Semillas de chía; Semillas de
    lino; Semillas de sésamo; Semillas de amapola; Mezcla de semillas; Crackers; Pretzels; Tortitas saladas; Altramuces; Habas fritas; Garbanzos tostados;
    Cóctel de frutos secos; Snacks; Aperitivos; Chips de verduras; Chips de yuca; Tostas; Palitos de pan; Almendras saladas; Avellanas tostadas;
    Cacahuetes tostados; Lino molido; Palomitas azucaradas; Patatas fritas de maíz; Piñones pelados; Pistachos salados; Pistachos tostados; Semillas de
    calabaza; Semillas de calabaza tostadas; Semillas de girasol; Semillas de girasol tostadas; Semillas de sésamo tostadas`,
  grano: `
    Arroz; Arroz redondo; Arroz largo; Arroz bomba; Arroz integral; Arroz basmati; Arroz jazmín; Arroz vaporizado; Arroz para sushi; Arroz para risotto;
    Arroz salvaje; Arroz en vasitos; Arroz precocido; Pasta; Pasta integral; Pasta fresca; Pasta sin gluten; Pasta de lentejas; Espaguetis; Espaguetis
    integrales; Macarrones; Macarrones integrales; Fideos; Fideos finos; Fideos gordos; Fideuá; Tallarines; Espirales; Hélices; Lazos; Penne; Fusilli;
    Linguine; Tagliatelle; Farfalle; Estrellitas; Letras de pasta; Pasta de colores; Placas de lasaña; Placas de canelones; Raviolis; Tortellini; Ñoquis;
    Noodles; Fideos chinos; Fideos de arroz; Fideos instantáneos; Lentejas; Lentejas pardinas; Lentejas rojas; Garbanzos; Alubias; Alubias blancas;
    Alubias rojas; Alubias negras; Alubias pintas; Judiones; Fabes; Judías blancas; Soja texturizada; Soja verde; Quinoa; Cuscús; Bulgur; Trigo sarraceno;
    Trigo tierno; Mijo; Cebada; Polenta; Sémola; Tapioca; Harina; Harina de trigo; Harina de fuerza; Harina integral; Harina de repostería; Harina de
    maíz; Harina de garbanzo; Harina de avena; Harina de arroz; Harina de espelta; Harina de almendra; Harina para rebozar; Harina para freír; Maicena;
    Levadura; Levadura química; Levadura fresca; Levadura de panadería; Bicarbonato; Preparado para bizcocho; Preparado para tortitas; Gofio; Masa de
    pizza; Masa quebrada; Masa de hojaldre; Masa de empanadillas; Obleas para empanadillas; Pasta filo; Gluten de trigo; Legumbres; Almidón de maíz;
    Alubias canela; Alubias moradas; Arroz aromático; Arroz blanco; Arroz Carnaroli; Arroz de grano largo; Arroz para paella; Copos de soja; Espaguetis de
    huevo; Espaguetis de trigo duro; Fideos celofán; Fideos de huevo; Fideos de soja; Fideos de trigo duro; Harina de castañas; Harina de soja; Harina de
    trigo integral; Lentejas negras; Lentejas pardas; Lentejas peladas; Lentejas rojas peladas; Lentejas rubias; Lentejas verdes; Macarrones de trigo
    duro; Maíz; Mezcla para tortitas; Pasta de arroz; Pasta de avena; Pasta de huevo; Pasta de maíz; Pasta de trigo duro; Pasta fresca de huevo; Sémola de
    arroz; Sémola de maíz; Soja; Tallarines de huevo; Tallarines de trigo duro`,
  conserva: `
    Atún; Atún en conserva; Atún en lata; Atún en aceite de oliva; Atún en aceite de girasol; Atún al natural; Atún en escabeche; Atún claro; Bonito del
    norte; Ventresca de atún; Sardinas en lata; Sardinas en aceite; Sardinas en tomate; Sardinillas; Caballa en lata; Melva; Mejillones en escabeche;
    Berberechos en lata; Almejas en lata; Navajas en lata; Calamares en su tinta; Pulpo en lata; Anchoas; Paté de atún; Hígado de bacalao; Garbanzos
    cocidos; Lentejas cocidas; Alubias cocidas; Alubias rojas cocidas; Guisantes en lata; Maíz dulce; Maíz en lata; Judías verdes en conserva; Espárragos
    blancos; Espárragos en conserva; Alcachofas en conserva; Champiñones en lata; Setas en conserva; Pimientos del piquillo; Pimientos asados; Pimientos
    en conserva; Menestra en conserva; Macedonia de verduras; Zanahoria rallada en bote; Remolacha en conserva; Palmitos; Aceitunas; Aceitunas verdes;
    Aceitunas negras; Aceitunas rellenas de anchoa; Aceitunas sin hueso; Aceitunas aliñadas; Aceitunas gordales; Aceitunas manzanilla; Pepinillos;
    Alcaparras; Alcaparrones; Cebollitas en vinagre; Banderillas; Encurtidos; Guindillas en vinagre; Chucrut; Kimchi; Tomate triturado; Tomate entero
    pelado; Tomate troceado; Tomate concentrado; Tomates secos; Pisto en conserva; Fabada en lata; Callos en lata; Albóndigas en lata; Lentejas en lata;
    Cocido en lata; Magro de cerdo en lata; Conservas; Brotes de soja en conserva; Leche de coco para cocinar; Aceitunas deshuesadas; Aceitunas
    hojiblanca; Aceitunas negras deshuesadas; Aceitunas rellenas; Aceitunas verdes deshuesadas; Aceitunas verdes rellenas; Aceitunas verdes rellenas de
    limón; Acelgas en conserva; Ajos encurtidos; Atún en aceite; Berenjenas encurtidas; Brotes de bambú; Champiñones en conserva; Champiñones laminados en
    conserva; Coles de Bruselas en conserva; Coliflor en conserva; Espárragos blancos en conserva; Espárragos verdes en conserva; Espinacas en conserva;
    Frutas en conserva; Guindillas encurtidas; Guisantes en conserva; Guisantes y zanahorias en conserva; Jengibre encurtido; Legumbres en conserva; Maíz
    en conserva; Patatas en conserva; Pepinos encurtidos; Pimientos encurtidos; Pimientos rojos en conserva; Piña en conserva en zumo; Puerros en
    conserva; Remolacha encurtida; Sardinas en aceite de girasol; Sardinas en aceite de oliva; Sardinas en conserva; Setas shiitake en conserva; Sopa en
    conserva; Tomates cherry secos; Tomates cherry secos en aceite; Tomates en conserva; Tomates secos en aceite; Zanahorias en conserva; Zanahorias
    encurtidas`,
  salsa: `
    Tomate frito; Tomate frito casero; Kétchup; Mayonesa; Mayonesa ligera; Mayonesa vegana; Mostaza; Mostaza de Dijon; Mostaza antigua; Mostaza con miel;
    Alioli; Salsa barbacoa; Salsa de soja; Salsa brava; Salsa rosa; Salsa césar; Salsa de yogur; Salsa boloñesa; Salsa carbonara; Salsa pesto; Pesto rojo;
    Salsa de queso; Salsa cuatro quesos; Salsa bechamel; Salsa agridulce; Salsa teriyaki; Salsa sriracha; Salsa tabasco; Salsa picante; Salsa mexicana;
    Salsa de champiñones; Salsa de pimienta; Salsa roquefort; Salsa tártara; Salsa verde; Salsa vizcaína; Salsa Perrins; Salsa curry; Salsa de ostras;
    Salsa kebab; Salsa para pasta; Salsa para pizza; Salsa para ensaladas; Vinagreta; Mojo picón; Mojo verde; Chimichurri; Guacamole; Hummus; Tahini;
    Wasabi; Miso; Leche de coco para curry; Pasta de curry; Sofrito; Salsas; Salsa mil islas; Salsa ranchera; Aderezos para ensaladas; Mayonesa con
    cebolla caramelizada; Mayonesa de Dijon; Mayonesa sin huevo; Mostaza dulce; Mostaza fina; Pasta de wasabi; Pesto; Salsa de chiles; Salsa de mostaza;
    Salsa de tomate con albahaca`,
  aceite: `
    Aceite de oliva; Aceite de oliva virgen extra; Aceite de oliva suave; Aceite de girasol; Aceite de coco; Aceite de sésamo; Aceite de aguacate; Aceite
    de maíz; Aceite para freír; Aceite en espray; Vinagre; Vinagre de vino; Vinagre de vino blanco; Vinagre de manzana; Vinagre de Jerez; Vinagre
    balsámico; Vinagre de Módena; Vinagre de arroz; Crema de vinagre balsámico; Manteca de cerdo; Manteca colorada; Aceite de almendras; Aceite de argán;
    Aceite de coco refinado; Aceite de girasol alto oleico; Aceite de nueces; Aceite de oliva virgen; Aceite de pepitas de uva`,
  especia: `
    Sal; Sal fina; Sal gorda; Sal en escamas; Sal del Himalaya; Sal marina; Pimienta; Pimienta negra; Pimienta negra en grano; Pimienta blanca; Pimentón;
    Pimentón dulce; Pimentón picante; Orégano; Tomillo; Romero; Laurel; Albahaca seca; Perejil seco; Comino; Canela; Canela en rama; Canela molida; Nuez
    moscada; Clavo; Cúrcuma; Curry; Azafrán; Colorante para paella; Sazonador para paella; Jengibre molido; Ajo en polvo; Cebolla en polvo; Cebolla frita
    crujiente; Cayena; Guindilla seca; Chile en polvo; Hierbas provenzales; Eneldo; Estragón; Salvia; Cardamomo; Anís estrellado; Anís en grano; Vainilla;
    Sésamo tostado; Ñoras; Pimiento choricero; Sazonador para pollo; Sazonador para carne; Sazonador para fajitas; Ras el hanout; Garam masala; Cinco
    especias; Especias; Pastillas de caldo; Avecrem; Azafrán en hebras; Comino en grano; Comino molido; Cúrcuma molida; Hierbas aromáticas; Laurel seco;
    Mejorana; Menta; Nuez moscada entera; Nuez moscada molida; Pimienta molida; Pimienta rosa en grano; Pimienta verde en grano; Sal de ajo; Vainilla en
    rama`,
  sopa: `
    Caldo de pollo; Caldo de carne; Caldo de verduras; Caldo de pescado; Caldo de cocido; Caldo para paella; Caldo casero; Sopa de fideos; Sopa de sobre;
    Sopa de pollo; Sopa de cebolla; Sopa de marisco; Crema de verduras; Crema de calabaza; Crema de calabacín; Crema de champiñones; Crema de puerros;
    Puré de patatas; Puré de patatas en copos; Gazpacho; Salmorejo; Ajoblanco; Caldo; Caldo en cubitos; Crema de espárragos; Crema de zanahoria; Puré;
    Sopa; Sopa de calabacín; Sopa de miso; Sopa de pescado`,
  plato: `
    Pizza; Pizza margarita; Pizza cuatro quesos; Pizza barbacoa; Pizza de jamón y queso; Pizza carbonara; Pizza de atún; Pizza prosciutto; Tortilla de
    patatas; Tortilla de patatas con cebolla; Tortilla de patatas sin cebolla; Lasaña; Canelones; Croquetas; Croquetas de jamón; Croquetas de pollo;
    Croquetas de bacalao; Empanada; Empanada de atún; Empanada de carne; Empanadillas; Ensaladilla rusa; Ensalada preparada; Ensalada césar; Ensalada de
    pasta; Ensalada de cangrejo; Pollo asado; Sushi; Paella; Arroz tres delicias; Fabada; Cocido; Lentejas preparadas; Macarrones con tomate; Espaguetis a
    la carbonara; Albóndigas en salsa; Sándwich; Sándwich mixto; Sándwich vegetal; Bocadillo; Wrap de pollo; Kebab; Burritos; Rollitos de primavera;
    Gyozas; Falafel; Tofu; Tofu ahumado; Seitán; Tempeh; Heura; Hamburguesas vegetales; Salchichas vegetales; Quiche; Pisto; Puré de verduras; Platos
    preparados; Comida preparada; Tortilla; Ensalada; Poke; Pasta rellena; Migas; Gachas; Baba ganush; Bocadillos con jamón; Bocadillos de huevo;
    Bocadillos de jamón y mantequilla; Bocadillos de queso Brie; Bocadillos de queso camembert; Bocadillos de queso Cheddar; Bocadillos de queso de cabra;
    Bocadillos de salchicha; Bocadillos de tocino; Brandade de bacalao; Canelones a la boloñesa; Canelones de carne de vacuno; Canelones de pescado; Carne
    vegetal; Empanada de bacalao; Empanada de espinacas; Empanada de pollo; Empanada de salmón; Empanada marinera; Empanadas de pollo y champiñones;
    Empanadilla argentina; Ensalada de atún; Ensalada de col; Ensalada griega; Ensaladas de arroz; Ensaladas de frutas; Ensaladas de patata; Fideos en
    taza; Frijoles refritos; Guisos; Lasaña boloñesa; Lasaña de atún; Lasaña vegetariana; Linguine a la boloñesa; Makis; Musaca; Pasta a la boloñesa;
    Pasta con salmón; Pasta estilo carbonara; Pasta fresca rellena de queso; Pasta rellena de carne; Pasta rellena de pescado; Pasta rellena de queso;
    Pasta rellena en salsa; Perritos calientes; Perritos calientes vegetales; Pizza boloñesa; Pizza de pollo; Pizzas de chorizo; Pizzas de pepperoni;
    Ratatouille; Ravioli de carne; Ravioli de champiñones; Ravioli de jamón; Ravioli de queso; Ravioli de salmón ahumado; Ravioli de ternera; Raviolis
    enlatados; Risotto; Risottos de champiñones; Sándwiches de atún; Sándwiches de falafel; Sándwiches de jamón; Sándwiches de jamón y queso; Sándwiches
    de mozzarella; Sándwiches de pescado; Sándwiches de pollo; Sándwiches de queso; Sándwiches de verduras y mayonesa; Sushi de atún; Sushi de pepino;
    Sushis de aguacate y salmón; Sushis de salmón; Tabulé; Tagliatelle a la boloñesa; Tagliatelle a la carbonara; Tagliatelle con champiñones; Tagliatelle
    con trufas; Tortellini de cuatro quesos; Tortellini de pollo; Tortellini de queso; Wraps de jamón; Wraps de pollo frito`,
  bebida: `
    Bebidas; Agua; Agua mineral; Agua con gas; Agua grande; Garrafa de agua; Botellines de agua; Agua de coco; Agua con sabor; Refrescos; Refresco de
    cola; Refresco de cola sin azúcar; Refresco de cola sin cafeína; Coca-Cola; Coca-Cola Zero; Pepsi; Refresco de naranja; Refresco de limón; Fanta;
    Aquarius; Nestea; Tónica; Gaseosa; Soda; Bebida isotónica; Bebida energética; Zumo; Zumo de naranja; Zumo de naranja con pulpa; Zumo de piña; Zumo de
    melocotón; Zumo de manzana; Zumo de uva; Zumo de tomate; Zumo de frutas; Zumo multifrutas; Zumo tropical; Zumo de limón; Zumo de arándanos; Zumo de
    granada; Zumos para niños; Zumos pequeños; Néctar de melocotón; Mosto; Limonada; Granizado de limón; Horchata de chufa; Smoothie; Cerveza sin alcohol;
    Cerveza tostada sin alcohol; Kombucha; Hielo; Bolsa de hielo; Sirope de granadina; Bebida de aloe vera; Ginger ale; Bitter; Vermut sin alcohol; Tinto
    de verano sin alcohol; Néctar de albaricoque; Néctar de arándanos; Néctar de frutas; Néctar de mango; Néctar de manzana; Néctar de maracuyá; Néctar de
    naranja; Néctar de pera; Néctar de piña; Néctar de pomelo; Néctar de uva; Néctar multifruta; Sidra sin alcohol; Smoothies de fruta; Zumo de ciruela;
    Zumo de fresa; Zumo de mandarina; Zumo de naranja sin pulpa; Zumo de pera; Zumo de pomelo; Zumo de uva blanca; Zumo de uva roja; Zumo de zanahoria`,
  alcohol: `
    Cerveza; Cerveza rubia; Cerveza tostada; Cerveza negra; Cerveza de trigo; Cerveza con limón; Cerveza IPA; Cerveza sin gluten; Latas de cerveza;
    Botellines de cerveza; Vino tinto; Vino blanco; Vino rosado; Vino dulce; Vino para cocinar; Vino espumoso; Cava; Champán; Sidra; Sangría; Tinto de
    verano; Vermut; Vermut rojo; Vermut blanco; Ginebra; Ron; Whisky; Vodka; Tequila; Brandy; Coñac; Anís; Orujo; Pacharán; Licor de hierbas; Licor de
    café; Crema de orujo; Crema de whisky; Vino de Jerez; Fino; Manzanilla de Sanlúcar; Moscatel; Vino de Rioja; Vino de Ribera del Duero; Lambrusco;
    Albariño; Verdejo; Aperol; Vino; Cerveza blanca; Licor; Licor de manzana; Sidra dulce; Vino caliente`,
  congelado: `
    Guisantes congelados; Judías verdes congeladas; Espinacas congeladas; Menestra congelada; Verduras congeladas; Salteado de verduras congelado; Brócoli
    congelado; Coliflor congelada; Habitas congeladas; Alcachofas congeladas; Setas congeladas; Cebolla picada congelada; Pimientos congelados; Maíz
    congelado; Ajo picado congelado; Perejil congelado; Patatas congeladas; Patatas fritas congeladas; Patatas bravas congeladas; Aros de cebolla; Pizza
    congelada; Lasaña congelada; Croquetas congeladas; Empanadillas congeladas; San Jacobos congelados; Nuggets congelados; Varitas de merluza; Merluza
    congelada; Filetes de merluza congelados; Bacalao congelado; Salmón congelado; Gambas congeladas; Gambas peladas congeladas; Langostinos congelados;
    Calamares a la romana; Calamares congelados; Anillas de calamar congeladas; Sepia congelada; Chipirones congelados; Pulpo congelado; Mejillones
    congelados; Marisco congelado; Preparado de paella congelado; Sopa de marisco congelada; Pescado congelado; Pollo congelado; Hamburguesas congeladas;
    Churros congelados; Croissants congelados; Pan congelado; Hojaldre congelado; Fruta congelada; Frutos rojos congelados; Fresas congeladas; Mango
    congelado; Helado; Helado de vainilla; Helado de chocolate; Helado de fresa; Helado de nata; Helado de turrón; Helado de limón; Helado de
    stracciatella; Tarrina de helado; Barra de helado; Bombones helados; Conos de helado; Polos; Sándwiches de helado; Sorbete de limón; Yogur helado;
    Tarta helada de chocolate; Arroz tres delicias congelado; Tortilla de patatas congelada; Congelados; Acelgas congeladas; Ajos tiernos congelados; Ajos
    troceados congelados; Albahaca congelada; Arándanos congelados; Aros de cebolla empanados; Arroz con vegetales congelados; Arroz precocido congelado;
    Berenjenas congeladas; Castañas congeladas; Cebollino congelado; Champiñones congelados; Coles de Bruselas congeladas; Eneldo congelado; Espárragos
    blancos congelados; Espárragos congelados; Espárragos verdes congelados; Falafel congelado; Frambuesas congeladas; Frutas del bosque congeladas;
    Frutas tropicales congeladas; Granizado; Granizado de café; Granizado de fresa; Granizado de horchata de chufa; Granizado de naranja; Guisantes verdes
    congelados; Helado con leche vegetal; Helado de mochi; Helado de palo de chocolate; Helado de vainilla y almendras; Helado de vainilla y macadamia;
    Hierbabuena congelada; Maíz en grano congelado; Maíz en mazorca congelado; Menta congelada; Moras congeladas; Patatas panadera congeladas; Pimientos
    amarillos congelados; Pimientos rojos congelados; Pimientos verdes congelados; Pistos congelados; Polos con leche vegetal; Polos de horchata de chufa;
    Ravioli congelado; Romanesco congelado; Sopa congelada; Sorbete; Sorbete de arándano; Sorbete de ciruela; Sorbete de frambuesa; Sorbete de fresa;
    Sorbete de higo; Sorbete de mandarina; Sorbete de mango; Sorbete de manzana; Sorbete de maracuyá; Sorbete de naranja; Sorbete de pera; Sorbete de
    piña; Sorbete multifruta; Tarta salada congelada; Tempuras de verduras congeladas; Zanahorias congeladas`,
  limpieza: `
    Detergente; Detergente en cápsulas; Detergente líquido; Detergente en polvo; Detergente para ropa oscura; Detergente para ropa delicada; Suavizante;
    Quitamanchas; Lejía; Lejía con detergente; Amoníaco; Lavavajillas; Lavavajillas a mano; Pastillas de lavavajillas; Sal para lavavajillas;
    Abrillantador; Limpiamáquinas; Fregasuelos; Friegasuelos; Limpiador multiusos; Limpiacristales; Limpiador de baño; Limpiador de cocina; Quitagrasas;
    Limpiador de vitrocerámica; Limpiador de horno; Limpiador de muebles; Limpiador de madera; Limpiador de parqué; Limpiador de acero; Limpiador WC; Gel
    WC; Pastillas para el WC; Antical; Desatascador; Desinfectante; Limpiador de lavadora; Antical para lavadora; Toallitas para el color; Toallitas de
    limpieza; Vinagre de limpieza; Bicarbonato de limpieza; Ambientador; Ambientador en espray; Ambientador para el coche; Insecticida; Antimosquitos;
    Trampas para cucarachas; Antipolillas; Antihumedad; Estropajos; Estropajo de aluminio; Estropajo salvauñas; Bayetas; Bayeta de microfibra; Esponjas;
    Guantes de limpieza; Guantes de látex; Guantes de nitrilo; Escoba; Recogedor; Fregona; Recambio de fregona; Cubo de fregar; Mopa; Recambio de mopa;
    Plumero; Cepillo de fregar; Escobilla del baño; Rodillo quitapelusas; Limpieza`,
  hogar: `
    Tijeras de cocina; Bolsas de basura; Bolsas de basura grandes; Bolsas de basura pequeñas; Bolsas de basura orgánica; Bolsas para congelar; Bolsas con
    cierre; Bolsas de la compra; Papel de cocina; Papel de aluminio; Papel film; Papel de horno; Servilletas; Manteles de papel; Platos desechables; Vasos
    desechables; Cubiertos desechables; Pajitas; Palillos; Moldes de papel; Bandejas de aluminio; Táperes; Tarros de cristal; Pinzas de la ropa; Perchas;
    Pilas; Pilas AA; Pilas AAA; Pilas de botón; Bombillas; Bombillas LED; Velas; Velas aromáticas; Velas de cumpleaños; Cerillas; Mechero; Pastillas de
    encendido; Carbón para barbacoa; Leña; Incienso; Cinta adhesiva; Pegamento; Alargador; Regleta; Tijeras; Folios; Cuaderno; Bolígrafos; Lápices;
    Rotuladores; Papel de regalo; Sobres; Globos; Flores; Plantas; Tierra para macetas; Abono para plantas; Hilo de coser; Betún; Plantillas para zapatos;
    Trapos de cocina; Filtros de agua; Agua destilada; Agua para la plancha; Cubiteras; Sartén; Abrelatas`,
  higiene: `
    Cuchillas; Jabón; Papel higiénico; Papel higiénico húmedo; Pañuelos de papel; Gel de ducha; Gel de baño; Gel sin jabón; Champú; Champú anticaspa;
    Champú para niños; Champú para cabello graso; Champú para cabello seco; Champú seco; Acondicionador; Mascarilla para el pelo; Jabón de manos; Jabón en
    pastilla; Jabón líquido; Pasta de dientes; Pasta de dientes para niños; Pasta de dientes blanqueadora; Pasta de dientes para encías; Cepillo de
    dientes; Cepillo de dientes para niños; Cabezales de cepillo eléctrico; Hilo dental; Cepillos interdentales; Enjuague bucal; Colutorio; Limpiador de
    prótesis dentales; Desodorante; Desodorante roll-on; Desodorante en espray; Colonia; Colonia para niños; Perfume; Crema hidratante; Crema corporal;
    Crema de manos; Crema de día; Crema de noche; Crema antiarrugas; Crema para los pies; Contorno de ojos; Sérum facial; Tónico facial; Agua micelar;
    Desmaquillante; Discos desmaquillantes; Algodón; Bastoncillos; Toallitas desmaquillantes; Toallitas húmedas; Protector labial; Vaselina; Aceite
    corporal; Exfoliante; Mascarilla facial; Protector solar; Crema solar; Crema solar para niños; Aftersun; Autobronceador; Compresas; Compresas de
    noche; Salvaslips; Tampones; Copa menstrual; Gel íntimo; Toallitas íntimas; Pañales para adultos; Empapadores; Maquinillas de afeitar; Cuchillas de
    afeitar; Recambios de cuchillas; Espuma de afeitar; Gel de afeitar; Loción para después del afeitado; Cera depilatoria; Crema depilatoria; Bandas de
    cera; Gomina; Laca; Espuma para el pelo; Tinte para el pelo; Gomas del pelo; Horquillas; Peine; Cepillo para el pelo; Lima de uñas; Cortaúñas;
    Quitaesmalte; Esmalte de uñas; Maquillaje; Base de maquillaje; Rímel; Pintalabios; Lápiz de ojos; Colorete; Corrector; Esponja de baño; Gel
    hidroalcohólico; Preservativos; Lubricante íntimo; Champú antipiojos`,
  botiquin: `
    Tiritas; Alcohol; Agua oxigenada; Povidona yodada; Gasas; Vendas; Esparadrapo; Suero fisiológico; Termómetro; Mascarillas; Paracetamol; Ibuprofeno;
    Aspirinas; Jarabe para la tos; Pastillas para la garganta; Espray nasal; Antiácido; Vitaminas; Vitamina C; Vitamina D; Magnesio; Colágeno; Omega 3;
    Melatonina; Probióticos; Proteína en polvo; Creatina; Repelente de mosquitos; Crema para picaduras; Crema para golpes; Lágrimas artificiales; Líquido
    de lentillas; Lentillas; Test de embarazo; Medicamentos; Tapones para los oídos; Bolsa de agua caliente; Aloe vera en gel; Botiquín`,
  bebe: `
    Pañales; Pañales talla 1; Pañales talla 2; Pañales talla 3; Pañales talla 4; Pañales talla 5; Pañales talla 6; Pañales de noche; Pañales de
    aprendizaje; Pañales bañador; Toallitas de bebé; Crema para el pañal; Gel de bebé; Champú de bebé; Colonia de bebé; Aceite de bebé; Crema hidratante
    de bebé; Polvos de talco; Leche de inicio; Leche de continuación; Leche de crecimiento; Leche infantil; Papilla de cereales; Papilla de frutas;
    Cereales para bebé; Potitos; Potitos de fruta; Potitos de verdura; Potitos de pollo; Bolsitas de fruta; Galletas para bebé; Yogures para bebé;
    Biberón; Tetinas; Chupete; Baberos; Discos de lactancia; Bastoncillos para bebé`,
  mascota: `
    Pienso; Pienso para perros; Pienso para gatos; Comida húmeda para perros; Comida húmeda para gatos; Comida para perros; Comida para gatos; Latas para
    perros; Latas para gatos; Sobres para gatos; Arena para gatos; Snacks para perros; Snacks para gatos; Huesos para perros; Galletas para perros;
    Palitos dentales para perros; Bolsas para excrementos; Empapadores para perros; Champú para perros; Antiparasitario para perros; Antiparasitario para
    gatos; Collar antipulgas; Juguetes para perros; Juguetes para gatos; Comida para pájaros; Alpiste; Comida para peces; Comida para conejos; Comida para
    hámster; Comida para tortugas; Heno; Serrín para mascotas; Toallitas para mascotas; Correa para perros; Leche para gatitos`,
};

// Marcas y otros nombres habituales.
window.OTROS_NOMBRES = {
  fruta: 'Banana; Frutos rojos; Macedonia',
  verdura: 'Judías; Endivias; Mezclum; Menestra; Shiitake; Trufa; Jalapeños; Germinados; Salteado de verduras',
  carne: 'Muslos; Contramuslos; Alitas; Pechugas; Filetes; Lomo; Chuletas; Costillas; Solomillo; Nuggets; Magro; Osobuco; Falda; Aguja; Manitas; Oreja; Careta; Criollos; Brochetas; Escalopines; Jamoncitos; Traseros de pollo; Gallina; Mollejas; Burger',
  embutido: 'Beicon; Campofrío; ElPozo; Peperoni; Pepperoni; Foie; Txistorra; Chicharrones; Tacos de jamón; Zurrapa',
  pan: 'Barra; Hogaza; Rosquilletas; Base de pizza; Masa para empanadas',
  conserva: 'Calvo; Isabel; Litoral; Bonduelle',
  sopa: 'Aneto; Gallina Blanca; Alvalle; Cubitos; Fumet',
  salsa: 'Heinz; Hellmanns; Ligeresa; Orlando; Solís; Ketchup; Tabasco; Barbacoa; Sriracha',
  especia: 'Chile; Colorante; Sésamo; Cuajo',
  aceite: 'Aceite; AOVE; Carbonell; Spray de aceite',
  cafe: 'Cacao; Nescafé; Nespresso; Dolce Gusto; Marcilla; ColaCao; Cola Cao; Nesquik; Cápsulas',
  desayuno: 'Nutella; Nocilla; Corn flakes; Chocapic; Special K; Stevia; Sirope',
  dulce: 'Oreo; Chips Ahoy; Príncipe; Digestive; KitKat; Kinder; Conguitos; Lacasitos; Milka; Filipinos; Nestlé postres; Tosta Rica; Kit kat; Chuches; Chucherías; Láminas de gelatina; Fondant',
  aperitivo: 'Pringles; Ruffles; Lays; Cheetos; Pelotazos; Torreznos; Cortezas; Semillas; Lino; Mix de frutos secos',
  yogur: 'Danone; Actimel; Activia; Danonino; Danet; Oikos; Bífidus; Mousse',
  leche: 'Puleva; Asturiana; Pascual; Central Lechera; Oatly; Tulipán; Manteca; Ghee',
  queso: 'Philadelphia; Babybel; La vaca que ríe; Caserío; El Caserío; Mascarpone; Parmesano; Gouda; Emmental; Brie; Camembert; Feta; Cheddar; Edam; Roquefort; Gorgonzola; Provolone; Ricotta; Havarti; Tetilla; Idiazábal; Manchego; Grana padano; Crema de queso',
  bolleria: 'Cruasanes; Madalenas; Bimbo; Donettes; Phoskitos; Bollycao; La Bella Easo; Pantera Rosa; Roscón',
  bebida: 'Cocacola; Kas; Sprite; Seven up; 7up; Trina; Red Bull; Monster; Schweppes; Casera; La Casera; Font Vella; Bezoya; Solán de Cabras; Don Simón; Bifrutas; Powerade; Isostar; Isotónica; Néctar; Sifón; Cola; Naranjada',
  alcohol: 'Mahou; Estrella Galicia; Estrella Damm; San Miguel; Cruzcampo; Alhambra; Heineken; Amstel; Rioja; Ribera; Martini; Baileys; Radler; Clara; Birras; Calimocho; Mistela; Jerez',
  congelado: 'Magnum; Findus; La Cocinera; Maxibon; Frigopie; Calippo; Cucuruchos; Conos; Mochis',
  limpieza: 'Fairy; Finish; Ariel; Skip; Dixan; Wipp; Norit; Colon; Flor; Mimosín; Vernel; KH-7; Don Limpio; Ajax; Cillit Bang; Viakal; Calgon; Scotch Brite; Vileda; Pato WC; Ambipur; Mistol; Asevi; Pronto; Neutrex; Vanish; Cubo; Guantes; Limpia; Limpiador; Limpiasuelos; Limpiamuebles; Blanqueador; Percarbonato; Desengrasante; Cera; Raid; Trampas; Trapos',
  hogar: 'Albal; Duracell; Tupper; Tuppers; Celo; Papel albal; Film; Bolsas; Papel; Platos; Vasos; Cubiertos; Tenedores; Cuchillos; Cucharas; Rollos de cocina; Mantel; Moldes; Pinzas; Tendedero; Cuerda; Tierra; Carbón',
  higiene: 'Gel; Pañuelos; Maquinillas; Scottex; Kleenex; Colgate; Oral-B; Sensodyne; Listerine; Nivea; Dove; Sanex; Rexona; Axe; Pantene; H&S; Gillette; Evax; Ausonia; Tampax; Durex; Garnier; Toallitas; Tinte; Esmalte; Crema de cara; Crema facial; Crema corporal; Sérum; Recambios cepillo; Aftershave; After sun; Condones; Lubricante',
  botiquin: 'Betadine; Frenadol; Strepsils; Gelocatil; Aquilea; Hansaplast; Almax; Jarabe; Antigripal; Omeprazol; Pastillas; Medicinas; Proteínas',
  bebe: 'Dodot; Huggies; Nenuco; Hero Baby; Blevit; Nutribén; Almirón; Papilla; Crema del culito',
  mascota: 'Whiskas; Friskies; Purina; Royal Canin; Pedigree; Affinity; Arena; Chuches para perro',
  grano: 'Spaghetti; Ramen; Maizena; Lacitos; Masa madre',
  pescado: 'Algas; Chicharros; Pescadilla; Marrajo; Ventresca; Ahumados; Rabas',
  plato: 'Perritos; Platos preparados; Tequeños',
};

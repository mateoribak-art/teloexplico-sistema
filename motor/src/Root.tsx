import { Composition, Folder, Still } from "remotion";
import { ALTO, ANCHO } from "./kit/marca";
import { PrototipoB, PrototipoC } from "./prototipos/Granizo";
import { ArmyBomb006, DURACION as DUR_006, FPS as FPS_006, Portada006 } from "./videos/006-army-bomb/Video";
import { Bts13Anios007, DURACION as DUR_007, FPS as FPS_007, Portada007 } from "./videos/007-bts-13-anios/Video";
import { Taller } from "./taller/Taller";
import { ALTO_C, ANCHO_C, CarruselPlaca } from "./carruseles/Carrusel";
import { Catalogo } from "./taller/Catalogo";
import { TallerMapa } from "./taller/TallerMapa";
import { BannerYT, BannerYTGuia } from "./taller/BannerYT";
import { Plantilla, PortadaPlantilla, calcularPlantilla, type PropsPlantilla } from "./plantilla/Plantilla";
import { DURACION as DUR_001, FPS as FPS_001, Heladera001, Portada001 } from "./videos/001-heladera/Video";
import { CorteDigestion002, DURACION as DUR_002, FPS as FPS_002, Portada002 } from "./videos/002-corte-digestion/Video";
import { DURACION as DUR_003, FPS as FPS_003, Portada003, VueltaCarne003 } from "./videos/003-vuelta-carne/Video";
import { DURACION as DUR_004, FPS as FPS_004, OlorALluvia004, Portada004 } from "./videos/004-olor-a-lluvia/Video";
import { DURACION as DUR_005, FPS as FPS_005, GranizoCalor005, Portada005 } from "./videos/005-granizo-calor/Video";
import { AireEn17008, DURACION as DUR_008, FPS as FPS_008, Portada008 } from "./videos/008-aire-en-17/Video";
import { Ventilador009, DURACION as DUR_009, FPS as FPS_009, Portada009 } from "./videos/009-ventilador-pieza-vacia/Video";

import { DURACION as DUR_012, FPS as FPS_012, LavarPollo012, Portada012 } from "./videos/012-lavar-pollo/Video";
import { CelularArroz014, DURACION as DUR_014, FPS as FPS_014, Portada014 } from "./videos/014-celular-arroz/Video";
import { DescongelarMesada015, DURACION as DUR_015, FPS as FPS_015, Portada015 } from "./videos/015-descongelar-mesada/Video";
import { DURACION as DUR_016, ElNinoClima016, FPS as FPS_016, Portada016 } from "./videos/016-el-nino-clima/Video";
import { DURACION as DUR_017, FPS as FPS_017, ParadojaCumpleanos017, Portada017 } from "./videos/017-paradoja-cumpleanos/Video";
import { DURACION as DUR_018, FPS as FPS_018, Portada018, RayoTrueno018 } from "./videos/018-rayo-trueno/Video";
import { DURACION as DUR_018R, FPS as FPS_018R, Portada018 as Portada018R, RefrescaTormenta018 } from "./videos/018-refresca-tormenta/Video";
import { DURACION as DUR_019, FPS as FPS_019, Portada019, SensacionTermica019 } from "./videos/019-sensacion-termica/Video";
import { DURACION as DUR_021, FPS as FPS_021, HeladeraParte2_021, Portada021 } from "./videos/021-heladera-parte-2/Video";
import { DURACION as DUR_022, FPS as FPS_022, Colectivo022, Portada022 } from "./videos/022-colectivo-de-a-dos/Video";
import { DURACION as DUR_020, FPS as FPS_020, PavaSeCorta3D, Portada020 } from "./videos/020-pava-se-corta/Video";
import { DURACION as DUR_025, FPS as FPS_025, NoquisDel29, Portada025 } from "./videos/025-noquis-del-29/Video";
import { DURACION as DUR_010, FPS as FPS_010, RayoMismoLugar3D, Portada010 } from "./videos/010-rayo-mismo-lugar/Video";
import { DURACION as DUR_DEMO_HORA, FPS as FPS_DEMO_HORA, HoraCorrida3D } from "./videos/demo-hora-corrida/Video";
import { DURACION as DUR_027, FPS as FPS_027, BondiDeBrasil3D, Portada027 } from "./videos/027-bondi-de-brasil/Video";
import { DURACION as DUR_026, FPS as FPS_026, MediodiaHoraCorrida3D, Portada026 } from "./videos/026-mediodia-hora-corrida/Video";
import { DURACION as DUR_028, FPS as FPS_028, YerbaPorAno3D, Portada028 } from "./videos/028-yerba-por-ano/Video";
import { DURACION as DUR_029, FPS as FPS_029, CataratasPorSegundo3D, Portada029 } from "./videos/029-cataratas-por-segundo/Video";
import { DURACION as DUR_030, FPS as FPS_030, FilaDelSuper3D, Portada030 } from "./videos/030-fila-del-super/Video";
import { DURACION as DUR_031, FPS as FPS_031, MurcielagoCiego3D, Portada031 } from "./videos/031-murcielago-ciego/Video";
import { DURACION as DUR_013, FPS as FPS_013, AlcoholCalor3D, Portada013 } from "./videos/013-alcohol-calor/Video";
import { DURACION as DUR_032, FPS as FPS_032, PeloMojado3D, Portada032 } from "./videos/032-pelo-mojado-resfrio/Video";
import { DURACION as DUR_033, FPS as FPS_033, GraciasMate3D, Portada033 } from "./videos/033-gracias-en-el-mate/Video";
import { DURACION as DUR_034, FPS as FPS_034, ArrozRecalentado3D, Portada034 } from "./videos/034-arroz-recalentado/Video";
import { DURACION as DUR_035, FPS as FPS_035, LavandinaVinagre3D, Portada035 } from "./videos/035-lavandina-vinagre/Video";
import { DURACION as DUR_036, FPS as FPS_036, ApagonHeladera3D, Portada036 } from "./videos/036-apagon-heladera/Video";
import { DURACION as DUR_048, FPS as FPS_048, GolpeDeCalor3D, Portada048 } from "./videos/048-golpe-de-calor/Video";
import { DURACION as DUR_046, FPS as FPS_046, PerroNoComas3D, Portada046 } from "./videos/046-perro-no-comas/Video";
import { DURACION as DUR_037,FPS as FPS_037, PerroEnElAuto3D, Portada037 } from "./videos/037-perro-en-el-auto/Video";
import { DURACION as DUR_047, FPS as FPS_047, PaqueteRetenido3D, Portada047 } from "./videos/047-paquete-retenido/Video";
import { DURACION as DUR_089, FPS as FPS_089, HolaCambieDeNumero3D, Portada089 } from "./videos/089-hola-cambie-de-numero/Video";
import { DURACION as DUR_049, FPS as FPS_049, PrimerCalorAclimatacion3D, Portada049 } from "./videos/049-primer-calor-aclimatacion/Video";
import { DURACION as DUR_050, FPS as FPS_050, Martes13NoViernes3D, Portada050 } from "./videos/050-martes-13-no-viernes/Video";
import { DURACION as DUR_051, FPS as FPS_051, LeonidasGrano3D, Portada051 } from "./videos/051-leonidas-grano-arena/Video";
import { DURACION as DUR_052, FPS as FPS_052, ZapatillaSobrecarga3D, Portada052 } from "./videos/052-zapatilla-sobrecarga/Video";
import { DURACION as DUR_053, FPS as FPS_053, CadenasParana3D, Portada053 } from "./videos/053-cadenas-parana/Video";
import { DURACION as DUR_057, FPS as FPS_057, Ruta40Punta3D, Portada057 } from "./videos/057-ruta-40-de-punta-a-punta/Video";
import { DURACION as DUR_058, FPS as FPS_058, AguaMate3D, Portada058 } from "./videos/058-agua-del-mate/Video";
import { DURACION as DUR_059, FPS as FPS_059, PibeChangoGuri3D, Portada059 } from "./videos/059-pibe-chango-guri/Video";
import { DURACION as DUR_061, FPS as FPS_061, HeladeraTermometro3D, Portada061 } from "./videos/061-heladera-termometro/Video";
import { DURACION as DUR_074, FPS as FPS_074, AfeitarPeloGrueso3D, Portada074 } from "./videos/074-afeitar-pelo-grueso/Video";
import { DURACION as DUR_076, FPS as FPS_076, CalentarElAuto3D, Portada076 } from "./videos/076-calentar-el-auto/Video";
import { DURACION as DUR_077, FPS as FPS_077, ApellidosGonzalez3D, Portada077 } from "./videos/077-apellidos-gonzalez/Video";
import { DURACION as DUR_078, FPS as FPS_078, PiedraPapelTijera3D, Portada078 } from "./videos/078-piedra-papel-tijera/Video";
import { DURACION as DUR_079,FPS as FPS_079, LeerPocaLuz3D, Portada079 } from "./videos/079-leer-poca-luz/Video";
import { DURACION as DUR_081, FPS as FPS_081, DosLitrosAgua3D, Portada081 } from "./videos/081-dos-litros-agua/Video";
import { DURACION as DUR_075, FPS as FPS_075, ParabrisasEmpanado3D, Portada075 } from "./videos/075-parabrisas-empanado/Video";
import { DURACION as DUR_064,FPS as FPS_064, NudillosArtritis3D, Portada064 } from "./videos/064-nudillos-artritis/Video";
import { DURACION as DUR_062,FPS as FPS_062, PoteMicroondas3D, Portada062 } from "./videos/062-pote-microondas/Video";
import { DURACION as DUR_082, FPS as FPS_082, MicroondasVitaminas3D, Portada082 } from "./videos/082-microondas-vitaminas/Video";
import { DURACION as DUR_083, FPS as FPS_083, BrindisCopas3D, Portada083 } from "./videos/083-brindis-copas/Video";
import { DURACION as DUR_090, FPS as FPS_090, SandiaVino3D, Portada090 } from "./videos/090-sandia-vino/Video";
import { DURACION as DUR_091, FPS as FPS_091, HuevosPuerta3D, Portada091 } from "./videos/091-huevos-puerta/Video";
import { DURACION as DUR_092, FPS as FPS_092, PavimentoPerro3D, Portada092 } from "./videos/092-pavimento-perro/Video";
import { DURACION as DUR_108, FPS as FPS_108, BebidaFriaSal3D, Portada108 } from "./videos/108-bebida-fria-sal/Video";
import { DURACION as DUR_110, FPS as FPS_110, PanDulceItalia3D, Portada110 } from "./videos/110-pan-dulce-italia/Video";
import { DURACION as DUR_109, FPS as FPS_109, CelularAlSol3D, Portada109 } from "./videos/109-celular-al-sol/Video";
import { DURACION as DUR_111, FPS as FPS_111, BateriaAutoParado3D, Portada111 } from "./videos/111-bateria-auto-parado/Video";
import { DURACION as DUR_112, FPS as FPS_112, CorteLuzDesenchufar3D, Portada112 } from "./videos/112-corte-luz-desenchufar/Video";
import { DURACION as DUR_114, FPS as FPS_114, PapaNoelCocaCola3D, Portada114 } from "./videos/114-papa-noel-coca-cola/Video";
import { DURACION as DUR_115, FPS as FPS_115, SeisSiete3D, Portada115 } from "./videos/115-seis-siete/Video";
import { DURACION as DUR_117, FPS as FPS_117, Obelisco3D, Portada117 } from "./videos/117-obelisco-31-dias/Video";
import { DURACION as DUR_118, FPS as FPS_118, Lunfardo3D, Portada118 } from "./videos/118-lunfardo-laburo/Video";
import { DURACION as DUR_119, FPS as FPS_119, PerroEdad3D, Portada119 } from "./videos/119-perro-siete-anios/Video";
import { DURACION as DUR_120, FPS as FPS_120, FiltroAire3D, Portada120 } from "./videos/120-filtro-aire/Video";
import { DURACION as DUR_121, FPS as FPS_121, PochocloPororo3D, Portada121 } from "./videos/121-pochoclo-pororo/Video";
import { DURACION as DUR_122, FPS as FPS_122, BiromeApellidos3D, Portada122 } from "./videos/122-birome-apellidos/Video";
import { DURACION as DUR_126, FPS as FPS_126, Atorrante3D, Portada126 } from "./videos/126-atorrante-origen/Video";
import { DURACION as DUR_127, FPS as FPS_127, Facturas3D, Portada127 } from "./videos/127-facturas-vigilante/Video";
import { DURACION as DUR_128, FPS as FPS_128, FichaTel3D, Portada128 } from "./videos/128-me-cayo-la-ficha/Video";
import { DURACION as DUR_130, FPS as FPS_130, Portada130, Quilombo3D } from "./videos/130-quilombo-origen/Video";
import { DURACION as DUR_131, FPS as FPS_131, MangoGambaLucaPalo3D, Portada131 } from "./videos/131-mango-gamba-luca-palo/Video";
import { DURACION as DUR_132, FPS as FPS_132, HamburguesaColor132, Portada132 } from "./videos/132-hamburguesa-color/Video";
// TMP-133 import { DURACION as DUR_133, FPS as FPS_133, HoraCena3D, Portada133 } from "./videos/133-hora-de-cena/Video";
import { DURACION as DUR_129, FPS as FPS_129, PanHeladera3D, Portada129 } from "./videos/129-pan-heladera/Video";
import { DURACION as DUR_134, FPS as FPS_134, VeranoNoArrancaPico3D, Portada134 } from "./videos/134-verano-no-arranca-pico/Video";
import { DURACION as DUR_135, FPS as FPS_135, CorchoSidra3D, Portada135 } from "./videos/135-corcho-sidra/Video";
import { DURACION as DUR_136, FPS as FPS_136, VitelTone3D, Portada136 } from "./videos/136-vitel-tone/Video";
import { DURACION as DUR_137, FPS as FPS_137, Sobras3D, Portada137 } from "./videos/137-sobras-nochebuena/Video";
import { DURACION as DUR_138, FPS as FPS_138, UvasDoce3D, Portada138 } from "./videos/138-uvas-doce-chicos/Video";
import { DURACION as DUR_139, FPS as FPS_139, CambioRegalo3D, Portada139 } from "./videos/139-cambio-de-regalo/Video";
import { DURACION as DUR_140, FPS as FPS_140, Estrellita3D, Portada140 } from "./videos/140-estrellita-mil-grados/Video";
import { DURACION as DUR_141, FPS as FPS_141, Cabalas3D, Portada141 } from "./videos/141-cabalas-lentejas-valija/Video";
import { DURACION as DUR_142, FPS as FPS_142, Hielo3D, Portada142 } from "./videos/142-hielo-de-la-bacha/Video";
import { DURACION as DUR_143, FPS as FPS_143, ElCalor3D, Portada143 } from "./videos/143-el-calor-la-calor/Video";
import { DURACION as DUR_144, FPS as FPS_144, PuntoMuerto3D, Portada144 } from "./videos/144-punto-muerto-bajada/Video";
import { DURACION as DUR_145, FPS as FPS_145, Manejar3D, Portada145 } from "./videos/145-manejar-dia-despues/Video";
import { DURACION as DUR_146, FPS as FPS_146, AnoNuevoAfuera146, Portada146 } from "./videos/146-ano-nuevo-afuera/Video";
import { DURACION as DUR_147, FPS as FPS_147, TortaFrita3D, Portada147 } from "./videos/147-torta-frita-sopaipilla/Video";
import { DURACION as DUR_148, FPS as FPS_148, Sombra3D, Portada148 } from "./videos/148-regla-de-la-sombra/Video";
import { DURACION as DUR_149, FPS as FPS_149, Riego3D, Portada149 } from "./videos/149-regar-al-mediodia/Video";
import { DURACION as DUR_150, FPS as FPS_150, Mayo3D, Portada150 } from "./videos/150-mayonesa-casera/Video";
import { DURACION as DUR_154, FPS as FPS_154, Naranju3D, Portada154 } from "./videos/154-naranju-marca/Video";
import { DURACION as DUR_151, FPS as FPS_151, PilaBoton3D, Portada151 } from "./videos/151-pila-boton-reyes/Video";
import { DURACION as DUR_152, FPS as FPS_152, TierraCercaSol3D, Portada152 } from "./videos/152-tierra-cerca-del-sol/Video";
import { DURACION as DUR_153, FPS as FPS_153, NaftaPremium3D, Portada153 } from "./videos/153-nafta-super-premium/Video";
import { DURACION as DUR_123, FPS as FPS_123,HorneroAveNacional3D, Portada123 } from "./videos/123-hornero-ave-nacional/Video";
import { DURACION as DUR_124, FPS as FPS_124, MedialunaManteca3D, Portada124 } from "./videos/124-medialuna-manteca/Video";
import { DURACION as DUR_125, FPS as FPS_125, HuevoDuroSemana3D, Portada125 } from "./videos/125-huevo-duro-semana/Video";
import { DURACION as DUR_107,FPS as FPS_107, AguinaldoMitad3D, Portada107 } from "./videos/107-aguinaldo-mitad/Video";
import { DURACION as DUR_106, FPS as FPS_106, PerroPirotecnia3D, Portada106 } from "./videos/106-perro-pirotecnia/Video";
import { DURACION as DUR_093, FPS as FPS_093, Quemadura3D, Portada093 } from "./videos/093-quemadura-manteca/Video";
import { DURACION as DUR_094, FPS as FPS_094, Ducha3D, Portada094 } from "./videos/094-ducha-bidones/Video";
import { DURACION as DUR_095, FPS as FPS_095, AireAuto3D, Portada095 } from "./videos/095-aire-auto-ventanas/Video";
import { DURACION as DUR_096, FPS as FPS_096, HeladeraAbierta3D, Portada096 } from "./videos/096-heladera-abierta/Video";
import { DURACION as DUR_098, FPS as FPS_098, FeriadosSeMueven3D, Portada098 } from "./videos/098-feriados-se-mueven/Video";
import { DURACION as DUR_099, FPS as FPS_099, DiaMasLargo3D, Portada099 } from "./videos/099-dia-mas-largo/Video";
import { DURACION as DUR_100, FPS as FPS_100, OlaDeCalor3D, Portada100 } from "./videos/100-ola-de-calor/Video";
import { DURACION as DUR_101, FPS as FPS_101, DomingosViejo3D, Portada101 } from "./videos/101-domingos-con-tu-viejo/Video";
import { DURACION as DUR_102, FPS as FPS_102, PizzaCorteJusto3D, Portada102 } from "./videos/102-pizza-corte-justo/Video";
import { DURACION as DUR_103,FPS as FPS_103, PapelLuna3D, Portada103 } from "./videos/103-papel-doblado-luna/Video";
import { DURACION as DUR_104,FPS as FPS_104, PiletaPeso3D, Portada104 } from "./videos/104-pileta-peso/Video";
import { DURACION as DUR_105,FPS as FPS_105, ComidaAfuera3D, Portada105 } from "./videos/105-comida-afuera-dos-horas/Video";
import { DURACION as DUR_097,FPS as FPS_097, PersianasVerano3D, Portada097 } from "./videos/097-persianas-verano/Video";
import { DURACION as DUR_085, FPS as FPS_085, FideosPared3D, Portada085 } from "./videos/085-fideos-pared/Video";
import { DURACION as DUR_084, FPS as FPS_084, FloreroDengue3D, Portada084 } from "./videos/084-florero-dengue/Video";
import { DURACION as DUR_086, FPS as FPS_086, PeritoMoreno3D, Portada086 } from "./videos/086-perito-moreno/Video";
import { DURACION as DUR_087, FPS as FPS_087, SiestaNasa3D, Portada087 } from "./videos/087-siesta-nasa/Video";
import { DURACION as DUR_088, FPS as FPS_088, ColectivoInvento3D, Portada088 } from "./videos/088-colectivo-invento/Video";
import { DURACION as DUR_065,FPS as FPS_065, VoseoVosOTu3D, Portada065 } from "./videos/065-voseo-vos-o-tu/Video";
import { DURACION as DUR_066, FPS as FPS_066, BilletesAnimales3D, Portada066 } from "./videos/066-billetes-animales/Video";
import { DURACION as DUR_067, FPS as FPS_067, DulceDeLeche3D, Portada067 } from "./videos/067-dulce-de-leche-origen/Video";
import { DURACION as DUR_068, FPS as FPS_068, Superluna3D, Portada068 } from "./videos/068-superluna-no-tan-grande/Video";
import { DURACION as DUR_069, FPS as FPS_069, Chicle3D069, Portada069 } from "./videos/069-chicle-siete-anios/Video";
import { DURACION as DUR_070, FPS as FPS_070, RayoLluvia3D070, Portada070 } from "./videos/070-rayo-despues-lluvia/Video";
import { DURACION as DUR_071, FPS as FPS_071, Pecera3D071, Portada071 } from "./videos/071-peces-memoria/Video";
import { DURACION as DUR_072, FPS as FPS_072, Cerebro3D072, Portada072 } from "./videos/072-diez-por-ciento-cerebro/Video";
import { DURACION as DUR_073, FPS as FPS_073, Muralla3D073, Portada073 } from "./videos/073-muralla-desde-espacio/Video";
import { DURACION as DUR_063, FPS as FPS_063, CheOrigen3D, Portada063 } from "./videos/063-che-origen/Video";
import { DURACION as DUR_060,FPS as FPS_060, CargaNoche3D, Portada060 } from "./videos/060-celular-carga-noche/Video";
import { DURACION as DUR_056,FPS as FPS_056, GtaTreceAnios3D, Portada056 } from "./videos/056-gta-trece-anios/Video";
import { DURACION as DUR_055, FPS as FPS_055, GtaViceCityMiami3D, Portada055 } from "./videos/055-gta-vice-city-miami/Video";
import { DURACION as DUR_054, FPS as FPS_054, GtaJuegosViolentos3D, Portada054 } from "./videos/054-gta-juegos-violentos/Video";
import { DURACION as DUR_038,FPS as FPS_038, CodigoWhatsapp3D, Portada038 } from "./videos/038-codigo-whatsapp/Video";
import { DURACION as DUR_039, FPS as FPS_039, SolNublado3D, Portada039 } from "./videos/039-sol-nublado/Video";
import { DURACION as DUR_040, FPS as FPS_040, ConsumoFantasma3D, Portada040 } from "./videos/040-consumo-fantasma/Video";
import { DURACION as DUR_042, FPS as FPS_042, LaburoItaliano3D, Portada042 } from "./videos/042-laburo-italiano/Video";
import { DURACION as DUR_043, FPS as FPS_043, FeriadosVisita3D, Portada043 } from "./videos/043-feriados-visita/Video";
import { DURACION as DUR_080, FPS as FPS_080, FindeLargoDic3D, Portada080 } from "./videos/080-finde-largo-diciembre/Video";
import { DURACION as DUR_045, FPS as FPS_045, UnaSolaTabla3D, Portada045 } from "./videos/045-una-sola-tabla/Video";
import { DURACION as DUR_044, FPS as FPS_044, MisaFabricaAviones3D, Portada044 } from "./videos/044-misa-fabrica-aviones/Video";
import { DURACION as DUR_041, FPS as FPS_041, CelularArroz041, Portada041 } from "./videos/041-celular-arroz-v2/Video";
import { DURACION as DUR_023, FPS as FPS_023, PerrosColores023, Portada023 } from "./videos/023-perros-colores/Video";
import { DURACION as DUR_024, FPS as FPS_024, GranizoCorto024, Portada024 } from "./videos/024-granizo-corto/Video";
import { DURACION as DUR_011, FPS as FPS_011, SalAgua011, Portada011 } from "./videos/011-sal-agua-hierve/Video";
// @letmeexplain.us: slugs con "en-" (logo, cierre y serie salen solos en inglés: kit/cuenta.ts)
import { DURACION as DUR_EN002, FPS as FPS_EN002, DstFarmersEn002, PortadaEn002 } from "./videos/en-002-dst-farmers/Video";
import { DURACION as DUR_EN003, FPS as FPS_EN003, FridgeLeftoversEn003, PortadaEn003 } from "./videos/en-003-fridge-leftovers/Video";
import { DURACION as DUR_EN004, FPS as FPS_EN004, SugarHyperEn004, PortadaEn004 } from "./videos/en-004-sugar-hyper/Video";
import { DURACION as DUR_EN005, FPS as FPS_EN005, FridgePart2En005, PortadaEn005 } from "./videos/en-005-fridge-part-2/Video";
import { DURACION as DUR_EN006, FPS as FPS_EN006, FiveSecondEn006, PortadaEn006 } from "./videos/en-006-five-second-rule/Video";
import { DURACION as DUR_EN007, FPS as FPS_EN007, FlipSteakEn007, PortadaEn007 } from "./videos/en-007-flip-steak/Video";
import { DURACION as DUR_EN008, FPS as FPS_EN008, WashChickenEn008, PortadaEn008 } from "./videos/en-008-wash-chicken/Video";
import { DURACION as DUR_EN009, FPS as FPS_EN009, CeilingFanEn009, PortadaEn009 } from "./videos/en-009-ceiling-fan/Video";
import { DURACION as DUR_EN010, FPS as FPS_EN010, ThermostatNightEn010, PortadaEn010 } from "./videos/en-010-thermostat-night/Video";
import { DURACION as DUR_EN033, FPS as FPS_EN033, TurkeyThawEn033, PortadaEn033 } from "./videos/en-033-turkey-thaw/Video";
import { DURACION as DUR_EN059, FPS as FPS_EN059, GeneratorEn059, PortadaEn059 } from "./videos/en-059-generator-garage/Video";
import { DURACION as DUR_EN060, FPS as FPS_EN060, HotWaterEn060, PortadaEn060 } from "./videos/en-060-hot-water-hands/Video";
import { DURACION as DUR_EN061, FPS as FPS_EN061, ColdPhoneEn061, PortadaEn061 } from "./videos/en-061-cold-phone/Video";
import { DURACION as DUR_EN066, FPS as FPS_EN066, OvenHeatEn066, PortadaEn066 } from "./videos/en-066-oven-heat/Video";
import { DURACION as DUR_EN067, FPS as FPS_EN067, WindshieldIceEn067, PortadaEn067 } from "./videos/en-067-windshield-ice/Video";
import { DURACION as DUR_EN068, FPS as FPS_EN068, RawDoughEn068, PortadaEn068 } from "./videos/en-068-raw-dough/Video";
import { DURACION as DUR_EN069, FPS as FPS_EN069, EightGlassesEn069, PortadaEn069 } from "./videos/en-069-eight-glasses/Video";
import { DURACION as DUR_EN070, FPS as FPS_EN070, BridgeIceEn070, PortadaEn070 } from "./videos/en-070-bridge-ice/Video";
import { DURACION as DUR_EN071, FPS as FPS_EN071, CarSeatCoatEn071, PortadaEn071 } from "./videos/en-071-car-seat-coat/Video";
import { DURACION as DUR_EN072, FPS as FPS_EN072, DryerLintEn072, PortadaEn072 } from "./videos/en-072-dryer-lint/Video";
import { DURACION as DUR_EN073, FPS as FPS_EN073, SodaPopCokeEn073, PortadaEn073 } from "./videos/en-073-soda-pop-coke/Video";
import { DURACION as DUR_EN074, FPS as FPS_EN074, PoinsettiaEn074, PortadaEn074 } from "./videos/en-074-poinsettia/Video";
import { DURACION as DUR_EN075, FPS as FPS_EN075, NeumaticoEn075, PortadaEn075 } from "./videos/en-075-tire-pressure-cold/Video";
import { DURACION as DUR_EN076, FPS as FPS_EN076, EnvaseEn076, PortadaEn076 } from "./videos/en-076-best-by-date/Video";
import { DURACION as DUR_EN077, FPS as FPS_EN077, QuemaduraEn077, PortadaEn077 } from "./videos/en-077-burn-butter/Video";
import { DURACION as DUR_EN078, FPS as FPS_EN078, CargaNocheEn078, PortadaEn078 } from "./videos/en-078-charge-overnight/Video";
import { DURACION as DUR_EN079, FPS as FPS_EN079, FireplaceAshesEn079, PortadaEn079 } from "./videos/en-079-fireplace-ashes/Video";
import { DURACION as DUR_EN080,FPS as FPS_EN080, BogoEn080, PortadaEn080 } from "./videos/en-080-bogo-half-off/Video";
import { DURACION as DUR_EN081, FPS as FPS_EN081, IceThicknessEn081, PortadaEn081 } from "./videos/en-081-ice-thickness/Video";
import { DURACION as DUR_EN082, FPS as FPS_EN082, FoggyWindshieldEn082, PortadaEn082 } from "./videos/en-082-foggy-windshield/Video";
import { DURACION as DUR_EN083, FPS as FPS_EN083, SnowTailpipeEn083, PortadaEn083 } from "./videos/en-083-snow-tailpipe/Video";
import { DURACION as DUR_EN084, FPS as FPS_EN084, BurgerColorEn084, PortadaEn084 } from "./videos/en-084-burger-color/Video";
import { DURACION as DUR_EN085, FPS as FPS_EN085, PreRinseDishesEn085, PortadaEn085 } from "./videos/en-085-pre-rinse-dishes/Video";
import { DURACION as DUR_EN086, FPS as FPS_EN086, MicrowaveTubEn086, PortadaEn086 } from "./videos/en-086-microwave-tub/Video";
import { DURACION as DUR_EN095, FPS as FPS_EN095, MoldesEn095, PortadaEn095 } from "./videos/en-095-baking-pan/Video";
import { DURACION as DUR_EN096, FPS as FPS_EN096, MoldyCheeseEn096, PortadaEn096 } from "./videos/en-096-moldy-cheese/Video";
import { DURACION as DUR_EN099, FPS as FPS_EN099, TeleEn099, PortadaEn099 } from "./videos/en-099-tv-close/Video";
import { DURACION as DUR_EN100, FPS as FPS_EN100, SubHoagieHeroEn100, PortadaEn100 } from "./videos/en-100-sub-hoagie-hero/Video";
import { DURACION as DUR_EN101, FPS as FPS_EN101, PhonePumpEn101, PortadaEn101 } from "./videos/en-101-phone-at-pump/Video";
import { DURACION as DUR_EN103, FPS as FPS_EN103, OilChangeEn103, PortadaEn103 } from "./videos/en-103-oil-change/Video";
import { CarrotsEyesEn104, DURACION as DUR_EN104, FPS as FPS_EN104, PortadaEn104 } from "./videos/en-104-carrots-eyes/Video";
import { DimLightEn106, DURACION as DUR_EN106, FPS as FPS_EN106, PortadaEn106 } from "./videos/en-106-dim-light-reading/Video";
import { ShavingThickerEn107, DURACION as DUR_EN107, FPS as FPS_EN107, PortadaEn107 } from "./videos/en-107-shaving-thicker/Video";
import { DURACION as DUR_EN102,FPS as FPS_EN102, SneakersTennisEn102, PortadaEn102 } from "./videos/en-102-sneakers-tennis/Video";
import { DURACION as DUR_EN105, FPS as FPS_EN105, FireflyBugEn105, PortadaEn105 } from "./videos/en-105-firefly-bug/Video";
import { DURACION as DUR_EN097,FPS as FPS_EN097, PremiumEn097, PortadaEn097 } from "./videos/en-097-premium-gas/Video";
import { DURACION as DUR_EN108, FPS as FPS_EN108, SolsticeEn108, PortadaEn108 } from "./videos/en-108-solstice-sunset/Video";
import { DURACION as DUR_EN109, FPS as FPS_EN109, LightningTwiceEn109, PortadaEn109 } from "./videos/en-109-lightning-twice/Video";
import { DURACION as DUR_EN110, FPS as FPS_EN110, FlightCanceledEn110, PortadaEn110 } from "./videos/en-110-flight-canceled/Video";
import { DURACION as DUR_EN111, FPS as FPS_EN111, StuckInSnowEn111, PortadaEn111 } from "./videos/en-111-stuck-in-snow/Video";
import { DURACION as DUR_EN112, FPS as FPS_EN112, EggnogBoozeEn112, PortadaEn112 } from "./videos/en-112-eggnog-booze/Video";
import { DURACION as DUR_EN098,FPS as FPS_EN098,GeminidsEn098, PortadaEn098 } from "./videos/en-098-geminids/Video";
import { DURACION as DUR_EN113, FPS as FPS_EN113, MoonIllusionEn113, PortadaEn113 } from "./videos/en-113-moon-illusion/Video";
import { DURACION as DUR_EN114, FPS as FPS_EN114, ChristmasHamEn114, PortadaEn114 } from "./videos/en-114-christmas-leftovers/Video";
import { DURACION as DUR_EN115, FPS as FPS_EN115, WrappingPaperEn115, PortadaEn115 } from "./videos/en-115-wrapping-paper-fire/Video";
import { DURACION as DUR_EN116, FPS as FPS_EN116, GiftReturnsEn116, PortadaEn116 } from "./videos/en-116-gift-returns/Video";
import { DURACION as DUR_EN117, FPS as FPS_EN117, ChampagneCorkEn117, PortadaEn117 } from "./videos/en-117-champagne-cork/Video";
import { DURACION as DUR_EN118, FPS as FPS_EN118, NoreasterNameEn118, PortadaEn118 } from "./videos/en-118-noreaster-name/Video";
import { DURACION as DUR_EN119, FPS as FPS_EN119, CoffeeSoberEn119, PortadaEn119 } from "./videos/en-119-coffee-sober/Video";
import { DURACION as DUR_EN120, FPS as FPS_EN120, SparklerHeatEn120, PortadaEn120 } from "./videos/en-120-sparkler-heat/Video";
import { DURACION as DUR_EN121, FPS as FPS_EN121, LuckyNewYearEn121, PortadaEn121 } from "./videos/en-121-lucky-new-year/Video";
import { DURACION as DUR_EN122, FPS as FPS_EN122, BlizzardSnowEn122, PortadaEn122 } from "./videos/en-122-blizzard-snow/Video";
import { DURACION as DUR_EN123, FPS as FPS_EN123, FireworksDogEn123, PortadaEn123 } from "./videos/en-123-fireworks-dog/Video";
import { DURACION as DUR_EN124, FPS as FPS_EN124, BeerLiquorEn124, PortadaEn124 } from "./videos/en-124-beer-before-liquor/Video";
import { DURACION as DUR_EN125, FPS as FPS_EN125, GrapesEn125, PortadaEn125 } from "./videos/en-125-midnight-grapes/Video";
import { DURACION as DUR_EN126, FPS as FPS_EN126, TreeStillUpEn126, PortadaEn126 } from "./videos/en-126-tree-still-up/Video";
import { DURACION as DUR_EN127, FPS as FPS_EN127, ChampagneSpoonEn127, PortadaEn127 } from "./videos/en-127-champagne-spoon/Video";
import { DURACION as DUR_EN128, FPS as FPS_EN128, HabitDaysEn128, PortadaEn128 } from "./videos/en-128-habit-21-days/Video";
import { DURACION as DUR_EN129, FPS as FPS_EN129, QuadrantidsEn129, PortadaEn129 } from "./videos/en-129-quadrantids-dawn/Video";
import { DURACION as DUR_EN087, FPS as FPS_EN087, PrecioUnidadEn087, PortadaEn087 } from "./videos/en-087-unit-price/Video";
import { DURACION as DUR_EN088, FPS as FPS_EN088, ShowerGallonsEn088, PortadaEn088 } from "./videos/en-088-shower-gallons/Video";
import { DURACION as DUR_EN089, FPS as FPS_EN089, FloodTurnAroundEn089, PortadaEn089 } from "./videos/en-089-flood-turn-around/Video";
import { DURACION as DUR_EN090, FPS as FPS_EN090, GreaseFireEn090, PortadaEn090 } from "./videos/en-090-grease-fire/Video";
import { DURACION as DUR_EN091, FPS as FPS_EN091, HoneyBabiesEn091, PortadaEn091 } from "./videos/en-091-honey-babies/Video";
import { DURACION as DUR_EN092, FPS as FPS_EN092, WaterHeaterEn092, PortadaEn092 } from "./videos/en-092-water-heater/Video";
import { DURACION as DUR_EN093, FPS as FPS_EN093, TireTreadEn093, PortadaEn093 } from "./videos/en-093-tire-tread/Video";
import { DURACION as DUR_EN094, FPS as FPS_EN094, DogPawsSaltEn094, PortadaEn094 } from "./videos/en-094-dog-paws-salt/Video";
import { DURACION as DUR_EN058,FPS as FPS_EN058, RefreezeEn058, PortadaEn058 } from "./videos/en-058-refreeze-meat/Video";
import { DURACION as DUR_EN043, FPS as FPS_EN043, CoffeeMathEn043, PortadaEn043 } from "./videos/en-043-coffee-math/Video";
import { DURACION as DUR_EN050, FPS as FPS_EN050, StackedDiscountsEn050, PortadaEn050 } from "./videos/en-050-stacked-discounts/Video";
import { DURACION as DUR_EN051, FPS as FPS_EN051, ReheatedRiceEn051, PortadaEn051 } from "./videos/en-051-reheated-rice/Video";
import { DURACION as DUR_EN044, FPS as FPS_EN044, WetHairEn044, PortadaEn044 } from "./videos/en-044-wet-hair/Video";
import { DURACION as DUR_EN045, FPS as FPS_EN045, CarWarmupEn045, PortadaEn045 } from "./videos/en-045-car-warmup/Video";
import { DURACION as DUR_EN053, FPS as FPS_EN053, FirstFrostEn053, PortadaEn053 } from "./videos/en-053-first-frost/Video";
import { DURACION as DUR_EN046, FPS as FPS_EN046, WindChillEn046, PortadaEn046 } from "./videos/en-046-wind-chill/Video";
import { DURACION as DUR_EN047, FPS as FPS_EN047, DogPeopleFoodEn047, PortadaEn047 } from "./videos/en-047-dog-people-food/Video";
import { DURACION as DUR_EN048, FPS as FPS_EN048, EggsFridgeEn048, PortadaEn048 } from "./videos/en-048-eggs-fridge/Video";
import { DURACION as DUR_EN052, FPS as FPS_EN052, CloudySunscreenEn052, PortadaEn052 } from "./videos/en-052-cloudy-sunscreen/Video";
import { DURACION as DUR_EN049,FPS as FPS_EN049, SpaceHeaterEn049, PortadaEn049 } from "./videos/en-049-space-heater/Video";
import { DURACION as DUR_EN056, FPS as FPS_EN056, SmokeAlarmEn056, PortadaEn056 } from "./videos/en-056-smoke-alarm/Video";
import { DURACION as DUR_EN057, FPS as FPS_EN057, TipMathEn057, PortadaEn057 } from "./videos/en-057-tip-math/Video";
import { DURACION as DUR_EN054,FPS as FPS_EN054, TreeLightsEn054, PortadaEn054 } from "./videos/en-054-tree-lights/Video";
import { DURACION as DUR_EN055, FPS as FPS_EN055, SaltIceEn055, PortadaEn055 } from "./videos/en-055-salt-ice/Video";
import { DURACION as DUR_EN062, FPS as FPS_EN062, WinterWatchEn062, PortadaEn062 } from "./videos/en-062-winter-watch-warning/Video";
import { DURACION as DUR_EN063, FPS as FPS_EN063, FridgeTempEn063, PortadaEn063 } from "./videos/en-063-fridge-temp/Video";
import { DURACION as DUR_EN064, FPS as FPS_EN064, GiftCardScamEn064, PortadaEn064 } from "./videos/en-064-gift-card-scam/Video";
import { DURACION as DUR_EN065, FPS as FPS_EN065, PizzaSizeEn065, PortadaEn065 } from "./videos/en-065-pizza-size/Video";
import { DURACION as DUR_EN041,FPS as FPS_EN041, PastaOilEn041, PortadaEn041 } from "./videos/en-041-pasta-oil/Video";
import { DURACION as DUR_EN042, FPS as FPS_EN042, FrozenPipesEn042, PortadaEn042 } from "./videos/en-042-frozen-pipes/Video";
import { DURACION as DUR_EN034, FPS as FPS_EN034, AlcoholEn034, PortadaEn034 } from "./videos/en-034-alcohol-cook-off/Video";
import { DURACION as DUR_EN035, FPS as FPS_EN035, StuffingEn035, PortadaEn035 } from "./videos/en-035-turkey-stuffing/Video";
import { DURACION as DUR_EN036, FPS as FPS_EN036, PhantomEn036, PortadaEn036 } from "./videos/en-036-phantom-charger/Video";
import { DURACION as DUR_EN037, FPS as FPS_EN037, GumEn037, PortadaEn037 } from "./videos/en-037-swallowed-gum/Video";
import { DURACION as DUR_EN011,FPS as FPS_EN011, ThawCounterEn011, PortadaEn011 } from "./videos/en-011-thaw-counter/Video";
import { DURACION as DUR_EN012, FPS as FPS_EN012, ThunderCountEn012, PortadaEn012 } from "./videos/en-012-thunder-count/Video";
import { DURACION as DUR_EN013, FPS as FPS_EN013, SearingJuicesEn013, PortadaEn013 } from "./videos/en-013-searing-juices/Video";
import { DURACION as DUR_EN014, FPS as FPS_EN014, BirthdayPairsEn014, PortadaEn014 } from "./videos/en-014-birthday-pairs/Video";
import { DURACION as DUR_EN015, FPS as FPS_EN015, RainSmellEn015, PortadaEn015 } from "./videos/en-015-rain-smell/Video";
import { DURACION as DUR_EN016, FPS as FPS_EN016, TooColdSnowEn016, PortadaEn016 } from "./videos/en-016-too-cold-snow/Video";
import { DURACION as DUR_EN017, FPS as FPS_EN017, HeatHeadEn017, PortadaEn017 } from "./videos/en-017-heat-head/Video";
import { DURACION as DUR_EN018, FPS as FPS_EN018, StormCooldownEn018, PortadaEn018 } from "./videos/en-018-storm-cooldown/Video";
import { DURACION as DUR_EN019, FPS as FPS_EN019, KnuckleCrackEn019, PortadaEn019 } from "./videos/en-019-knuckle-crack/Video";
import { DURACION as DUR_EN020, FPS as FPS_EN020, AcSixtyEn020, PortadaEn020 } from "./videos/en-020-ac-sixty/Video";
import { DURACION as DUR_EN021,FPS as FPS_EN021, OtherLineEn021, PortadaEn021 } from "./videos/en-021-other-line/Video";
import { DURACION as DUR_EN022, FPS as FPS_EN022, PowerOutageEn022, PortadaEn022 } from "./videos/en-022-power-outage-fridge/Video";
import { DURACION as DUR_EN023, FPS as FPS_EN023, PackageTextEn023, PortadaEn023 } from "./videos/en-023-package-text/Video";
import { DURACION as DUR_EN024, FPS as FPS_EN024, HeatIndexEn024, PortadaEn024 } from "./videos/en-024-heat-index/Video";
import { DURACION as DUR_EN027, FPS as FPS_EN027, BleachVinegarEn027, PortadaEn027 } from "./videos/en-027-bleach-vinegar/Video";
import { DURACION as DUR_EN025, FPS as FPS_EN025, DogHotCarEn025, PortadaEn025 } from "./videos/en-025-dog-hot-car/Video";
import { DURACION as DUR_EN038, FPS as FPS_EN038, LakeEffectSnowEn038, PortadaEn038 } from "./videos/en-038-lake-effect-snow/Video";
import { DURACION as DUR_EN039, FPS as FPS_EN039, PolarVortexEn039, PortadaEn039 } from "./videos/en-039-polar-vortex/Video";
import { DURACION as DUR_EN040, FPS as FPS_EN040, PowerballOddsEn040, PortadaEn040 } from "./videos/en-040-powerball-odds/Video";
import { DURACION as DUR_EN026,FPS as FPS_EN026, ElNinoWinterEn026, PortadaEn026 } from "./videos/en-026-el-nino-winter/Video";
import { DURACION as DUR_EN028, FPS as FPS_EN028, TurkeySleepyEn028, PortadaEn028 } from "./videos/en-028-turkey-sleepy/Video";
import { DURACION as DUR_EN029, FPS as FPS_EN029, SwimAfterEatingEn029, PortadaEn029 } from "./videos/en-029-swim-after-eating/Video";
import { DURACION as DUR_EN030, FPS as FPS_EN030, ViolentGamesEn030, PortadaEn030 } from "./videos/en-030-violent-games/Video";
import { DURACION as DUR_EN031, FPS as FPS_EN031, GtaViceCityEn031, PortadaEn031 } from "./videos/en-031-gta-vice-city/Video";
import { DURACION as DUR_EN032, FPS as FPS_EN032, GtaThirteenEn032, PortadaEn032 } from "./videos/en-032-gta-13-years/Video";
import { DURACION as DUR_EN001,FPS as FPS_EN001, PhoneRiceEn001, PortadaEn001 } from "./videos/en-001-phone-rice/Video";

// Cada video nuevo suma su <Composition> (id "hNNN-slug") y su <Still> de portada (id "pNNN-slug").
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="videos">
        <Composition id="h001-heladera" component={Heladera001} durationInFrames={DUR_001} fps={FPS_001} width={ANCHO} height={ALTO} />
        <Composition id="h002-corte-digestion" component={CorteDigestion002} durationInFrames={DUR_002} fps={FPS_002} width={ANCHO} height={ALTO} />
        <Composition id="h003-vuelta-carne" component={VueltaCarne003} durationInFrames={DUR_003} fps={FPS_003} width={ANCHO} height={ALTO} />
        <Composition id="h004-olor-a-lluvia" component={OlorALluvia004} durationInFrames={DUR_004} fps={FPS_004} width={ANCHO} height={ALTO} />
        <Composition id="h005-granizo-calor" component={GranizoCalor005} durationInFrames={DUR_005} fps={FPS_005} width={ANCHO} height={ALTO} />
        <Composition id="h006-army-bomb" component={ArmyBomb006} durationInFrames={DUR_006} fps={FPS_006} width={ANCHO} height={ALTO} />
        <Composition id="h007-bts-13-anios" component={Bts13Anios007} durationInFrames={DUR_007} fps={FPS_007} width={ANCHO} height={ALTO} />
        <Composition id="h008-aire-en-17" component={AireEn17008} durationInFrames={DUR_008} fps={FPS_008} width={ANCHO} height={ALTO} />
        <Composition id="h009-ventilador-pieza-vacia" component={Ventilador009} durationInFrames={DUR_009} fps={FPS_009} width={ANCHO} height={ALTO} />
        <Composition id="h012-lavar-pollo" component={LavarPollo012} durationInFrames={DUR_012} fps={FPS_012} width={ANCHO} height={ALTO} />
        <Composition id="h014-celular-arroz" component={CelularArroz014} durationInFrames={DUR_014} fps={FPS_014} width={ANCHO} height={ALTO} />
        <Composition id="h015-descongelar-mesada" component={DescongelarMesada015} durationInFrames={DUR_015} fps={FPS_015} width={ANCHO} height={ALTO} />
        <Composition id="h016-el-nino-clima" component={ElNinoClima016} durationInFrames={DUR_016} fps={FPS_016} width={ANCHO} height={ALTO} />
        <Composition id="h017-paradoja-cumpleanos" component={ParadojaCumpleanos017} durationInFrames={DUR_017} fps={FPS_017} width={ANCHO} height={ALTO} />
        <Composition id="h018-rayo-trueno" component={RayoTrueno018} durationInFrames={DUR_018} fps={FPS_018} width={ANCHO} height={ALTO} />
        <Composition id="h018-refresca-tormenta" component={RefrescaTormenta018} durationInFrames={DUR_018R} fps={FPS_018R} width={ANCHO} height={ALTO} />
        <Composition id="h019-sensacion-termica" component={SensacionTermica019} durationInFrames={DUR_019} fps={FPS_019} width={ANCHO} height={ALTO} />
        <Composition id="h021-heladera-parte-2" component={HeladeraParte2_021} durationInFrames={DUR_021} fps={FPS_021} width={ANCHO} height={ALTO} />
        <Composition id="h022-colectivo-de-a-dos" component={Colectivo022} durationInFrames={DUR_022} fps={FPS_022} width={ANCHO} height={ALTO} />
        <Composition id="h020-pava-se-corta" component={PavaSeCorta3D} durationInFrames={DUR_020} fps={FPS_020} width={ANCHO} height={ALTO} />
        <Composition id="h025-noquis-del-29" component={NoquisDel29} durationInFrames={DUR_025} fps={FPS_025} width={ANCHO} height={ALTO} />
        <Composition id="h010-rayo-mismo-lugar" component={RayoMismoLugar3D} durationInFrames={DUR_010} fps={FPS_010} width={ANCHO} height={ALTO} />
        <Composition id="h027-bondi-de-brasil" component={BondiDeBrasil3D} durationInFrames={DUR_027} fps={FPS_027} width={ANCHO} height={ALTO} />
        <Composition id="h028-yerba-por-ano" component={YerbaPorAno3D} durationInFrames={DUR_028} fps={FPS_028} width={ANCHO} height={ALTO} />
        <Composition id="h029-cataratas-por-segundo" component={CataratasPorSegundo3D} durationInFrames={DUR_029} fps={FPS_029} width={ANCHO} height={ALTO} />
        <Composition id="h030-fila-del-super" component={FilaDelSuper3D} durationInFrames={DUR_030} fps={FPS_030} width={ANCHO} height={ALTO} />
        <Composition id="h031-murcielago-ciego" component={MurcielagoCiego3D} durationInFrames={DUR_031} fps={FPS_031} width={ANCHO} height={ALTO} />
        <Composition id="h013-alcohol-calor" component={AlcoholCalor3D} durationInFrames={DUR_013} fps={FPS_013} width={ANCHO} height={ALTO} />
        <Composition id="h032-pelo-mojado-resfrio" component={PeloMojado3D} durationInFrames={DUR_032} fps={FPS_032} width={ANCHO} height={ALTO} />
        <Still id="p032-pelo-mojado-resfrio" component={Portada032} width={ANCHO} height={ALTO} />
        <Composition id="h033-gracias-en-el-mate" component={GraciasMate3D} durationInFrames={DUR_033} fps={FPS_033} width={ANCHO} height={ALTO} />
        <Still id="p033-gracias-en-el-mate" component={Portada033} width={ANCHO} height={ALTO} />
        <Composition id="h034-arroz-recalentado" component={ArrozRecalentado3D} durationInFrames={DUR_034} fps={FPS_034} width={ANCHO} height={ALTO} />
        <Still id="p034-arroz-recalentado" component={Portada034} width={ANCHO} height={ALTO} />
        <Composition id="h035-lavandina-vinagre" component={LavandinaVinagre3D} durationInFrames={DUR_035} fps={FPS_035} width={ANCHO} height={ALTO} />
        <Still id="p035-lavandina-vinagre" component={Portada035} width={ANCHO} height={ALTO} />
        <Composition id="h036-apagon-heladera" component={ApagonHeladera3D} durationInFrames={DUR_036} fps={FPS_036} width={ANCHO} height={ALTO} />
        <Still id="p036-apagon-heladera" component={Portada036} width={ANCHO} height={ALTO} />
        <Composition id="h037-perro-en-el-auto" component={PerroEnElAuto3D} durationInFrames={DUR_037} fps={FPS_037} width={ANCHO} height={ALTO} />
        <Still id="p037-perro-en-el-auto" component={Portada037} width={ANCHO} height={ALTO} />
        <Composition id="h046-perro-no-comas" component={PerroNoComas3D} durationInFrames={DUR_046} fps={FPS_046} width={ANCHO} height={ALTO} />
        <Still id="p046-perro-no-comas" component={Portada046} width={ANCHO} height={ALTO} />
        <Composition id="h048-golpe-de-calor" component={GolpeDeCalor3D} durationInFrames={DUR_048} fps={FPS_048} width={ANCHO} height={ALTO} />
        <Still id="p048-golpe-de-calor" component={Portada048} width={ANCHO} height={ALTO} />
        <Composition id="h047-paquete-retenido" component={PaqueteRetenido3D} durationInFrames={DUR_047} fps={FPS_047} width={ANCHO} height={ALTO} />
        <Still id="p047-paquete-retenido" component={Portada047} width={ANCHO} height={ALTO} />
        <Composition id="h089-hola-cambie-de-numero" component={HolaCambieDeNumero3D} durationInFrames={DUR_089} fps={FPS_089} width={ANCHO} height={ALTO} />
        <Still id="p089-hola-cambie-de-numero" component={Portada089} width={ANCHO} height={ALTO} />
        <Composition id="h049-primer-calor-aclimatacion" component={PrimerCalorAclimatacion3D} durationInFrames={DUR_049} fps={FPS_049} width={ANCHO} height={ALTO} />
        <Still id="p049-primer-calor-aclimatacion" component={Portada049} width={ANCHO} height={ALTO} />
        <Composition id="h050-martes-13-no-viernes" component={Martes13NoViernes3D} durationInFrames={DUR_050} fps={FPS_050} width={ANCHO} height={ALTO} />
        <Still id="p050-martes-13-no-viernes" component={Portada050} width={ANCHO} height={ALTO} />
        <Composition id="h051-leonidas-grano-arena" component={LeonidasGrano3D} durationInFrames={DUR_051} fps={FPS_051} width={ANCHO} height={ALTO} />
        <Still id="p051-leonidas-grano-arena" component={Portada051} width={ANCHO} height={ALTO} />
        <Composition id="h052-zapatilla-sobrecarga" component={ZapatillaSobrecarga3D} durationInFrames={DUR_052} fps={FPS_052} width={ANCHO} height={ALTO} />
        <Still id="p052-zapatilla-sobrecarga" component={Portada052} width={ANCHO} height={ALTO} />
        <Composition id="h053-cadenas-parana" component={CadenasParana3D} durationInFrames={DUR_053} fps={FPS_053} width={ANCHO} height={ALTO} />
        <Still id="p053-cadenas-parana" component={Portada053} width={ANCHO} height={ALTO} />
        <Composition id="h054-gta-juegos-violentos" component={GtaJuegosViolentos3D} durationInFrames={DUR_054} fps={FPS_054} width={ANCHO} height={ALTO} />
        <Still id="p054-gta-juegos-violentos" component={Portada054} width={ANCHO} height={ALTO} />
        <Composition id="h057-ruta-40-de-punta-a-punta" component={Ruta40Punta3D} durationInFrames={DUR_057} fps={FPS_057} width={ANCHO} height={ALTO} />
        <Still id="p057-ruta-40-de-punta-a-punta" component={Portada057} width={ANCHO} height={ALTO} />
        <Composition id="h058-agua-del-mate" component={AguaMate3D} durationInFrames={DUR_058} fps={FPS_058} width={ANCHO} height={ALTO} />
        <Still id="p058-agua-del-mate" component={Portada058} width={ANCHO} height={ALTO} />
        <Composition id="h059-pibe-chango-guri" component={PibeChangoGuri3D} durationInFrames={DUR_059} fps={FPS_059} width={ANCHO} height={ALTO} />
        <Still id="p059-pibe-chango-guri" component={Portada059} width={ANCHO} height={ALTO} />
        <Composition id="h060-celular-carga-noche" component={CargaNoche3D} durationInFrames={DUR_060} fps={FPS_060} width={ANCHO} height={ALTO} />
        <Still id="p060-celular-carga-noche" component={Portada060} width={ANCHO} height={ALTO} />
        <Composition id="h061-heladera-termometro" component={HeladeraTermometro3D} durationInFrames={DUR_061} fps={FPS_061} width={ANCHO} height={ALTO} />
        <Still id="p061-heladera-termometro" component={Portada061} width={ANCHO} height={ALTO} />
        <Composition id="h062-pote-microondas" component={PoteMicroondas3D} durationInFrames={DUR_062} fps={FPS_062} width={ANCHO} height={ALTO} />
        <Still id="p062-pote-microondas" component={Portada062} width={ANCHO} height={ALTO} />
        <Composition id="h082-microondas-vitaminas" component={MicroondasVitaminas3D} durationInFrames={DUR_082} fps={FPS_082} width={ANCHO} height={ALTO} />
        <Still id="p082-microondas-vitaminas" component={Portada082} width={ANCHO} height={ALTO} />
        <Composition id="h083-brindis-copas" component={BrindisCopas3D} durationInFrames={DUR_083} fps={FPS_083} width={ANCHO} height={ALTO} />
        <Still id="p083-brindis-copas" component={Portada083} width={ANCHO} height={ALTO} />
        <Composition id="h090-sandia-vino" component={SandiaVino3D} durationInFrames={DUR_090} fps={FPS_090} width={ANCHO} height={ALTO} />
        <Still id="p090-sandia-vino" component={Portada090} width={ANCHO} height={ALTO} />
        <Composition id="h091-huevos-puerta" component={HuevosPuerta3D} durationInFrames={DUR_091} fps={FPS_091} width={ANCHO} height={ALTO} />
        <Still id="p091-huevos-puerta" component={Portada091} width={ANCHO} height={ALTO} />
        <Composition id="h092-pavimento-perro" component={PavimentoPerro3D} durationInFrames={DUR_092} fps={FPS_092} width={ANCHO} height={ALTO} />
        <Still id="p092-pavimento-perro" component={Portada092} width={ANCHO} height={ALTO} />
        <Composition id="h106-perro-pirotecnia" component={PerroPirotecnia3D} durationInFrames={DUR_106} fps={FPS_106} width={ANCHO} height={ALTO} />
        <Still id="p106-perro-pirotecnia" component={Portada106} width={ANCHO} height={ALTO} />
        <Composition id="h108-bebida-fria-sal" component={BebidaFriaSal3D} durationInFrames={DUR_108} fps={FPS_108} width={ANCHO} height={ALTO} />
        <Still id="p108-bebida-fria-sal" component={Portada108} width={ANCHO} height={ALTO} />
        <Composition id="h111-bateria-auto-parado" component={BateriaAutoParado3D} durationInFrames={DUR_111} fps={FPS_111} width={ANCHO} height={ALTO} />
        <Still id="p111-bateria-auto-parado" component={Portada111} width={ANCHO} height={ALTO} />
        <Composition id="h112-corte-luz-desenchufar" component={CorteLuzDesenchufar3D} durationInFrames={DUR_112} fps={FPS_112} width={ANCHO} height={ALTO} />
        <Still id="p112-corte-luz-desenchufar" component={Portada112} width={ANCHO} height={ALTO} />
        <Composition id="h114-papa-noel-coca-cola" component={PapaNoelCocaCola3D} durationInFrames={DUR_114} fps={FPS_114} width={ANCHO} height={ALTO} />
        <Still id="p114-papa-noel-coca-cola" component={Portada114} width={ANCHO} height={ALTO} />
        <Composition id="h115-seis-siete" component={SeisSiete3D} durationInFrames={DUR_115} fps={FPS_115} width={ANCHO} height={ALTO} />
        <Still id="p115-seis-siete" component={Portada115} width={ANCHO} height={ALTO} />
        <Composition id="h117-obelisco-31-dias" component={Obelisco3D} durationInFrames={DUR_117} fps={FPS_117} width={ANCHO} height={ALTO} />
        <Still id="p117-obelisco-31-dias" component={Portada117} width={ANCHO} height={ALTO} />
        <Composition id="h118-lunfardo-laburo" component={Lunfardo3D} durationInFrames={DUR_118} fps={FPS_118} width={ANCHO} height={ALTO} />
        <Still id="p118-lunfardo-laburo" component={Portada118} width={ANCHO} height={ALTO} />
        <Composition id="h119-perro-siete-anios" component={PerroEdad3D} durationInFrames={DUR_119} fps={FPS_119} width={ANCHO} height={ALTO} />
        <Still id="p119-perro-siete-anios" component={Portada119} width={ANCHO} height={ALTO} />
        <Composition id="h120-filtro-aire" component={FiltroAire3D} durationInFrames={DUR_120} fps={FPS_120} width={ANCHO} height={ALTO} />
        <Still id="p120-filtro-aire" component={Portada120} width={ANCHO} height={ALTO} />
        <Composition id="h121-pochoclo-pororo" component={PochocloPororo3D} durationInFrames={DUR_121} fps={FPS_121} width={ANCHO} height={ALTO} />
        <Still id="p121-pochoclo-pororo" component={Portada121} width={ANCHO} height={ALTO} />
        <Composition id="h122-birome-apellidos" component={BiromeApellidos3D} durationInFrames={DUR_122} fps={FPS_122} width={ANCHO} height={ALTO} />
        <Still id="p122-birome-apellidos" component={Portada122} width={ANCHO} height={ALTO} />
        <Composition id="h126-atorrante-origen" component={Atorrante3D} durationInFrames={DUR_126} fps={FPS_126} width={ANCHO} height={ALTO} />
        <Still id="p126-atorrante-origen" component={Portada126} width={ANCHO} height={ALTO} />
        <Composition id="h127-facturas-vigilante" component={Facturas3D} durationInFrames={DUR_127} fps={FPS_127} width={ANCHO} height={ALTO} />
        <Still id="p127-facturas-vigilante" component={Portada127} width={ANCHO} height={ALTO} />
        <Composition id="h128-me-cayo-la-ficha" component={FichaTel3D} durationInFrames={DUR_128} fps={FPS_128} width={ANCHO} height={ALTO} />
        <Still id="p128-me-cayo-la-ficha" component={Portada128} width={ANCHO} height={ALTO} />
        <Composition id="h131-mango-gamba-luca-palo" component={MangoGambaLucaPalo3D} durationInFrames={DUR_131} fps={FPS_131} width={ANCHO} height={ALTO} />
        <Still id="p131-mango-gamba-luca-palo" component={Portada131} width={ANCHO} height={ALTO} />
        <Composition id="h132-hamburguesa-color" component={HamburguesaColor132} durationInFrames={DUR_132} fps={FPS_132} width={ANCHO} height={ALTO} />
        <Still id="p132-hamburguesa-color" component={Portada132} width={ANCHO} height={ALTO} />
        <Composition id="h134-verano-no-arranca-pico" component={VeranoNoArrancaPico3D} durationInFrames={DUR_134} fps={FPS_134} width={ANCHO} height={ALTO} />
        <Still id="p134-verano-no-arranca-pico" component={Portada134} width={ANCHO} height={ALTO} />
        <Composition id="h135-corcho-sidra" component={CorchoSidra3D} durationInFrames={DUR_135} fps={FPS_135} width={ANCHO} height={ALTO} />
        <Still id="p135-corcho-sidra" component={Portada135} width={ANCHO} height={ALTO} />
        <Composition id="h136-vitel-tone" component={VitelTone3D} durationInFrames={DUR_136} fps={FPS_136} width={ANCHO} height={ALTO} />
        <Still id="p136-vitel-tone" component={Portada136} width={ANCHO} height={ALTO} />
        <Composition id="h137-sobras-nochebuena" component={Sobras3D} durationInFrames={DUR_137} fps={FPS_137} width={ANCHO} height={ALTO} />
        <Still id="p137-sobras-nochebuena" component={Portada137} width={ANCHO} height={ALTO} />
        <Composition id="h138-uvas-doce-chicos" component={UvasDoce3D} durationInFrames={DUR_138} fps={FPS_138} width={ANCHO} height={ALTO} />
        <Still id="p138-uvas-doce-chicos" component={Portada138} width={ANCHO} height={ALTO} />
        <Composition id="h139-cambio-de-regalo" component={CambioRegalo3D} durationInFrames={DUR_139} fps={FPS_139} width={ANCHO} height={ALTO} />
        <Still id="p139-cambio-de-regalo" component={Portada139} width={ANCHO} height={ALTO} />
        <Composition id="h140-estrellita-mil-grados" component={Estrellita3D} durationInFrames={DUR_140} fps={FPS_140} width={ANCHO} height={ALTO} />
        <Still id="p140-estrellita-mil-grados" component={Portada140} width={ANCHO} height={ALTO} />
        <Composition id="h141-cabalas-lentejas-valija" component={Cabalas3D} durationInFrames={DUR_141} fps={FPS_141} width={ANCHO} height={ALTO} />
        <Still id="p141-cabalas-lentejas-valija" component={Portada141} width={ANCHO} height={ALTO} />
        <Composition id="h142-hielo-de-la-bacha" component={Hielo3D} durationInFrames={DUR_142} fps={FPS_142} width={ANCHO} height={ALTO} />
        <Still id="p142-hielo-de-la-bacha" component={Portada142} width={ANCHO} height={ALTO} />
        <Composition id="h143-el-calor-la-calor" component={ElCalor3D} durationInFrames={DUR_143} fps={FPS_143} width={ANCHO} height={ALTO} />
        <Still id="p143-el-calor-la-calor" component={Portada143} width={ANCHO} height={ALTO} />
        <Composition id="h144-punto-muerto-bajada" component={PuntoMuerto3D} durationInFrames={DUR_144} fps={FPS_144} width={ANCHO} height={ALTO} />
        <Still id="p144-punto-muerto-bajada" component={Portada144} width={ANCHO} height={ALTO} />
        <Composition id="h145-manejar-dia-despues" component={Manejar3D} durationInFrames={DUR_145} fps={FPS_145} width={ANCHO} height={ALTO} />
        <Still id="p145-manejar-dia-despues" component={Portada145} width={ANCHO} height={ALTO} />
        <Composition id="h146-ano-nuevo-afuera" component={AnoNuevoAfuera146} durationInFrames={DUR_146} fps={FPS_146} width={ANCHO} height={ALTO} />
        <Still id="p146-ano-nuevo-afuera" component={Portada146} width={ANCHO} height={ALTO} />
        <Composition id="h147-torta-frita-sopaipilla" component={TortaFrita3D} durationInFrames={DUR_147} fps={FPS_147} width={ANCHO} height={ALTO} />
        <Still id="p147-torta-frita-sopaipilla" component={Portada147} width={ANCHO} height={ALTO} />
        <Composition id="h148-regla-de-la-sombra" component={Sombra3D} durationInFrames={DUR_148} fps={FPS_148} width={ANCHO} height={ALTO} />
        <Still id="p148-regla-de-la-sombra" component={Portada148} width={ANCHO} height={ALTO} />
        <Composition id="h149-regar-al-mediodia" component={Riego3D} durationInFrames={DUR_149} fps={FPS_149} width={ANCHO} height={ALTO} />
        <Still id="p149-regar-al-mediodia" component={Portada149} width={ANCHO} height={ALTO} />
        <Composition id="h150-mayonesa-casera" component={Mayo3D} durationInFrames={DUR_150} fps={FPS_150} width={ANCHO} height={ALTO} />
        <Still id="p150-mayonesa-casera" component={Portada150} width={ANCHO} height={ALTO} />
        <Composition id="h154-naranju-marca" component={Naranju3D} durationInFrames={DUR_154} fps={FPS_154} width={ANCHO} height={ALTO} />
        <Still id="p154-naranju-marca" component={Portada154} width={ANCHO} height={ALTO} />
        <Composition id="h151-pila-boton-reyes" component={PilaBoton3D} durationInFrames={DUR_151} fps={FPS_151} width={ANCHO} height={ALTO} />
        <Still id="p151-pila-boton-reyes" component={Portada151} width={ANCHO} height={ALTO} />
        <Composition id="h152-tierra-cerca-del-sol" component={TierraCercaSol3D} durationInFrames={DUR_152} fps={FPS_152} width={ANCHO} height={ALTO} />
        <Still id="p152-tierra-cerca-del-sol" component={Portada152} width={ANCHO} height={ALTO} />
        <Composition id="h153-nafta-super-premium" component={NaftaPremium3D} durationInFrames={DUR_153} fps={FPS_153} width={ANCHO} height={ALTO} />
        <Still id="p153-nafta-super-premium" component={Portada153} width={ANCHO} height={ALTO} />
        {/* TMP-133 <Composition id="h133-hora-de-cena" component={HoraCena3D} durationInFrames={DUR_133} fps={FPS_133} width={ANCHO} height={ALTO} />
        <Still id="p133-hora-de-cena" component={Portada133} width={ANCHO} height={ALTO} /> */}
        <Composition id="h130-quilombo-origen" component={Quilombo3D} durationInFrames={DUR_130} fps={FPS_130} width={ANCHO} height={ALTO} />
        <Still id="p130-quilombo-origen" component={Portada130} width={ANCHO} height={ALTO} />
        <Composition id="h129-pan-heladera" component={PanHeladera3D} durationInFrames={DUR_129} fps={FPS_129} width={ANCHO} height={ALTO} />
        <Still id="p129-pan-heladera" component={Portada129} width={ANCHO} height={ALTO} />
        <Composition id="h123-hornero-ave-nacional" component={HorneroAveNacional3D} durationInFrames={DUR_123} fps={FPS_123} width={ANCHO} height={ALTO} />
        <Still id="p123-hornero-ave-nacional" component={Portada123} width={ANCHO} height={ALTO} />
        <Composition id="h124-medialuna-manteca" component={MedialunaManteca3D} durationInFrames={DUR_124} fps={FPS_124} width={ANCHO} height={ALTO} />
        <Still id="p124-medialuna-manteca" component={Portada124} width={ANCHO} height={ALTO} />
        <Composition id="h125-huevo-duro-semana" component={HuevoDuroSemana3D} durationInFrames={DUR_125} fps={FPS_125} width={ANCHO} height={ALTO} />
        <Still id="p125-huevo-duro-semana" component={Portada125} width={ANCHO} height={ALTO} />
        <Composition id="h110-pan-dulce-italia" component={PanDulceItalia3D} durationInFrames={DUR_110} fps={FPS_110} width={ANCHO} height={ALTO} />
        <Still id="p110-pan-dulce-italia" component={Portada110} width={ANCHO} height={ALTO} />
        <Composition id="h109-celular-al-sol" component={CelularAlSol3D} durationInFrames={DUR_109} fps={FPS_109} width={ANCHO} height={ALTO} />
        <Still id="p109-celular-al-sol" component={Portada109} width={ANCHO} height={ALTO} />
        <Composition id="h107-aguinaldo-mitad" component={AguinaldoMitad3D} durationInFrames={DUR_107} fps={FPS_107} width={ANCHO} height={ALTO} />
        <Still id="p107-aguinaldo-mitad" component={Portada107} width={ANCHO} height={ALTO} />
        <Composition id="h093-quemadura-manteca" component={Quemadura3D} durationInFrames={DUR_093} fps={FPS_093} width={ANCHO} height={ALTO} />
        <Still id="p093-quemadura-manteca" component={Portada093} width={ANCHO} height={ALTO} />
        <Composition id="h094-ducha-bidones" component={Ducha3D} durationInFrames={DUR_094} fps={FPS_094} width={ANCHO} height={ALTO} />
        <Still id="p094-ducha-bidones" component={Portada094} width={ANCHO} height={ALTO} />
        <Composition id="h095-aire-auto-ventanas" component={AireAuto3D} durationInFrames={DUR_095} fps={FPS_095} width={ANCHO} height={ALTO} />
        <Still id="p095-aire-auto-ventanas" component={Portada095} width={ANCHO} height={ALTO} />
        <Composition id="h096-heladera-abierta" component={HeladeraAbierta3D} durationInFrames={DUR_096} fps={FPS_096} width={ANCHO} height={ALTO} />
        <Still id="p096-heladera-abierta" component={Portada096} width={ANCHO} height={ALTO} />
        <Composition id="h097-persianas-verano" component={PersianasVerano3D} durationInFrames={DUR_097} fps={FPS_097} width={ANCHO} height={ALTO} />
        <Still id="p097-persianas-verano" component={Portada097} width={ANCHO} height={ALTO} />
        <Composition id="h098-feriados-se-mueven" component={FeriadosSeMueven3D} durationInFrames={DUR_098} fps={FPS_098} width={ANCHO} height={ALTO} />
        <Still id="p098-feriados-se-mueven" component={Portada098} width={ANCHO} height={ALTO} />
        <Composition id="h099-dia-mas-largo" component={DiaMasLargo3D} durationInFrames={DUR_099} fps={FPS_099} width={ANCHO} height={ALTO} />
        <Still id="p099-dia-mas-largo" component={Portada099} width={ANCHO} height={ALTO} />
        <Composition id="h100-ola-de-calor" component={OlaDeCalor3D} durationInFrames={DUR_100} fps={FPS_100} width={ANCHO} height={ALTO} />
        <Still id="p100-ola-de-calor" component={Portada100} width={ANCHO} height={ALTO} />
        <Composition id="h101-domingos-con-tu-viejo" component={DomingosViejo3D} durationInFrames={DUR_101} fps={FPS_101} width={ANCHO} height={ALTO} />
        <Still id="p101-domingos-con-tu-viejo" component={Portada101} width={ANCHO} height={ALTO} />
        <Composition id="h102-pizza-corte-justo" component={PizzaCorteJusto3D} durationInFrames={DUR_102} fps={FPS_102} width={ANCHO} height={ALTO} />
        <Still id="p102-pizza-corte-justo" component={Portada102} width={ANCHO} height={ALTO} />
        <Composition id="h103-papel-doblado-luna" component={PapelLuna3D} durationInFrames={DUR_103} fps={FPS_103} width={ANCHO} height={ALTO} />
        <Still id="p103-papel-doblado-luna" component={Portada103} width={ANCHO} height={ALTO} />
        <Composition id="h104-pileta-peso" component={PiletaPeso3D} durationInFrames={DUR_104} fps={FPS_104} width={ANCHO} height={ALTO} />
        <Still id="p104-pileta-peso" component={Portada104} width={ANCHO} height={ALTO} />
        <Composition id="h105-comida-afuera-dos-horas" component={ComidaAfuera3D} durationInFrames={DUR_105} fps={FPS_105} width={ANCHO} height={ALTO} />
        <Still id="p105-comida-afuera-dos-horas" component={Portada105} width={ANCHO} height={ALTO} />
        <Composition id="h086-perito-moreno" component={PeritoMoreno3D} durationInFrames={DUR_086} fps={FPS_086} width={ANCHO} height={ALTO} />
        <Still id="p086-perito-moreno" component={Portada086} width={ANCHO} height={ALTO} />
        <Composition id="h087-siesta-nasa" component={SiestaNasa3D} durationInFrames={DUR_087} fps={FPS_087} width={ANCHO} height={ALTO} />
        <Still id="p087-siesta-nasa" component={Portada087} width={ANCHO} height={ALTO} />
        <Composition id="h088-colectivo-invento" component={ColectivoInvento3D} durationInFrames={DUR_088} fps={FPS_088} width={ANCHO} height={ALTO} />
        <Still id="p088-colectivo-invento" component={Portada088} width={ANCHO} height={ALTO} />
        <Composition id="h084-florero-dengue" component={FloreroDengue3D} durationInFrames={DUR_084} fps={FPS_084} width={ANCHO} height={ALTO} />
        <Still id="p084-florero-dengue" component={Portada084} width={ANCHO} height={ALTO} />
        <Composition id="h063-che-origen" component={CheOrigen3D} durationInFrames={DUR_063} fps={FPS_063} width={ANCHO} height={ALTO} />
        <Still id="p063-che-origen" component={Portada063} width={ANCHO} height={ALTO} />
        <Composition id="h065-voseo-vos-o-tu" component={VoseoVosOTu3D} durationInFrames={DUR_065} fps={FPS_065} width={ANCHO} height={ALTO} />
        <Still id="p065-voseo-vos-o-tu" component={Portada065} width={ANCHO} height={ALTO} />
        <Composition id="h066-billetes-animales" component={BilletesAnimales3D} durationInFrames={DUR_066} fps={FPS_066} width={ANCHO} height={ALTO} />
        <Still id="p066-billetes-animales" component={Portada066} width={ANCHO} height={ALTO} />
        <Composition id="h067-dulce-de-leche-origen" component={DulceDeLeche3D} durationInFrames={DUR_067} fps={FPS_067} width={ANCHO} height={ALTO} />
        <Still id="p067-dulce-de-leche-origen" component={Portada067} width={ANCHO} height={ALTO} />
        <Composition id="h068-superluna-no-tan-grande" component={Superluna3D} durationInFrames={DUR_068} fps={FPS_068} width={ANCHO} height={ALTO} />
        <Still id="p068-superluna-no-tan-grande" component={Portada068} width={ANCHO} height={ALTO} />
        <Composition id="h069-chicle-siete-anios" component={Chicle3D069} durationInFrames={DUR_069} fps={FPS_069} width={ANCHO} height={ALTO} />
        <Still id="p069-chicle-siete-anios" component={Portada069} width={ANCHO} height={ALTO} />
        <Composition id="h070-rayo-despues-lluvia" component={RayoLluvia3D070} durationInFrames={DUR_070} fps={FPS_070} width={ANCHO} height={ALTO} />
        <Still id="p070-rayo-despues-lluvia" component={Portada070} width={ANCHO} height={ALTO} />
        <Composition id="h071-peces-memoria" component={Pecera3D071} durationInFrames={DUR_071} fps={FPS_071} width={ANCHO} height={ALTO} />
        <Still id="p071-peces-memoria" component={Portada071} width={ANCHO} height={ALTO} />
        <Composition id="h072-diez-por-ciento-cerebro" component={Cerebro3D072} durationInFrames={DUR_072} fps={FPS_072} width={ANCHO} height={ALTO} />
        <Still id="p072-diez-por-ciento-cerebro" component={Portada072} width={ANCHO} height={ALTO} />
        <Composition id="h073-muralla-desde-espacio" component={Muralla3D073} durationInFrames={DUR_073} fps={FPS_073} width={ANCHO} height={ALTO} />
        <Still id="p073-muralla-desde-espacio" component={Portada073} width={ANCHO} height={ALTO} />
        <Composition id="h064-nudillos-artritis" component={NudillosArtritis3D} durationInFrames={DUR_064} fps={FPS_064} width={ANCHO} height={ALTO} />
        <Still id="p064-nudillos-artritis" component={Portada064} width={ANCHO} height={ALTO} />
        <Composition id="h074-afeitar-pelo-grueso" component={AfeitarPeloGrueso3D} durationInFrames={DUR_074} fps={FPS_074} width={ANCHO} height={ALTO} />
        <Still id="p074-afeitar-pelo-grueso" component={Portada074} width={ANCHO} height={ALTO} />
        <Composition id="h075-parabrisas-empanado" component={ParabrisasEmpanado3D} durationInFrames={DUR_075} fps={FPS_075} width={ANCHO} height={ALTO} />
        <Still id="p075-parabrisas-empanado" component={Portada075} width={ANCHO} height={ALTO} />
        <Composition id="h076-calentar-el-auto" component={CalentarElAuto3D} durationInFrames={DUR_076} fps={FPS_076} width={ANCHO} height={ALTO} />
        <Still id="p076-calentar-el-auto" component={Portada076} width={ANCHO} height={ALTO} />
        <Composition id="h077-apellidos-gonzalez" component={ApellidosGonzalez3D} durationInFrames={DUR_077} fps={FPS_077} width={ANCHO} height={ALTO} />
        <Still id="p077-apellidos-gonzalez" component={Portada077} width={ANCHO} height={ALTO} />
        <Composition id="h078-piedra-papel-tijera" component={PiedraPapelTijera3D} durationInFrames={DUR_078} fps={FPS_078} width={ANCHO} height={ALTO} />
        <Still id="p078-piedra-papel-tijera" component={Portada078} width={ANCHO} height={ALTO} />
        <Composition id="h079-leer-poca-luz"component={LeerPocaLuz3D} durationInFrames={DUR_079} fps={FPS_079} width={ANCHO} height={ALTO} />
        <Still id="p079-leer-poca-luz" component={Portada079} width={ANCHO} height={ALTO} />
        <Composition id="h081-dos-litros-agua" component={DosLitrosAgua3D} durationInFrames={DUR_081} fps={FPS_081} width={ANCHO} height={ALTO} />
        <Still id="p081-dos-litros-agua" component={Portada081} width={ANCHO} height={ALTO} />
        <Composition id="h085-fideos-pared" component={FideosPared3D} durationInFrames={DUR_085} fps={FPS_085} width={ANCHO} height={ALTO} />
        <Still id="p085-fideos-pared" component={Portada085} width={ANCHO} height={ALTO} />
        <Composition id="h056-gta-trece-anios"component={GtaTreceAnios3D} durationInFrames={DUR_056} fps={FPS_056} width={ANCHO} height={ALTO} />
        <Still id="p056-gta-trece-anios" component={Portada056} width={ANCHO} height={ALTO} />
        <Composition id="h055-gta-vice-city-miami"component={GtaViceCityMiami3D} durationInFrames={DUR_055} fps={FPS_055} width={ANCHO} height={ALTO} />
        <Still id="p055-gta-vice-city-miami" component={Portada055} width={ANCHO} height={ALTO} />
        <Composition id="h038-codigo-whatsapp"component={CodigoWhatsapp3D} durationInFrames={DUR_038} fps={FPS_038} width={ANCHO} height={ALTO} />
        <Still id="p038-codigo-whatsapp" component={Portada038} width={ANCHO} height={ALTO} />
        <Composition id="h039-sol-nublado" component={SolNublado3D} durationInFrames={DUR_039} fps={FPS_039} width={ANCHO} height={ALTO} />
        <Still id="p039-sol-nublado" component={Portada039} width={ANCHO} height={ALTO} />
        <Composition id="h045-una-sola-tabla" component={UnaSolaTabla3D} durationInFrames={DUR_045} fps={FPS_045} width={ANCHO} height={ALTO} />
        <Still id="p045-una-sola-tabla" component={Portada045} width={ANCHO} height={ALTO} />
        <Composition id="h040-consumo-fantasma" component={ConsumoFantasma3D} durationInFrames={DUR_040} fps={FPS_040} width={ANCHO} height={ALTO} />
        <Still id="p040-consumo-fantasma" component={Portada040} width={ANCHO} height={ALTO} />
        <Composition id="h042-laburo-italiano" component={LaburoItaliano3D} durationInFrames={DUR_042} fps={FPS_042} width={ANCHO} height={ALTO} />
        <Still id="p042-laburo-italiano" component={Portada042} width={ANCHO} height={ALTO} />
        <Composition id="h043-feriados-visita" component={FeriadosVisita3D} durationInFrames={DUR_043} fps={FPS_043} width={ANCHO} height={ALTO} />
        <Still id="p043-feriados-visita" component={Portada043} width={ANCHO} height={ALTO} />
        <Composition id="h080-finde-largo-diciembre" component={FindeLargoDic3D} durationInFrames={DUR_080} fps={FPS_080} width={ANCHO} height={ALTO} />
        <Still id="p080-finde-largo-diciembre" component={Portada080} width={ANCHO} height={ALTO} />
        <Composition id="h044-misa-fabrica-aviones" component={MisaFabricaAviones3D} durationInFrames={DUR_044} fps={FPS_044} width={ANCHO} height={ALTO} />
        <Still id="p044-misa-fabrica-aviones" component={Portada044} width={ANCHO} height={ALTO} />
        <Composition id="h041-celular-arroz-v2" component={CelularArroz041} durationInFrames={DUR_041} fps={FPS_041} width={ANCHO} height={ALTO} />
        <Still id="p041-celular-arroz-v2" component={Portada041} width={ANCHO} height={ALTO} />
        <Composition id="h026-mediodia-hora-corrida" component={MediodiaHoraCorrida3D} durationInFrames={DUR_026} fps={FPS_026} width={ANCHO} height={ALTO} />
        <Composition id="demo-hora-corrida" component={HoraCorrida3D} durationInFrames={DUR_DEMO_HORA} fps={FPS_DEMO_HORA} width={ANCHO} height={ALTO} />
        <Composition id="h023-perros-colores" component={PerrosColores023} durationInFrames={DUR_023} fps={FPS_023} width={ANCHO} height={ALTO} />
        <Composition id="h024-granizo-corto" component={GranizoCorto024} durationInFrames={DUR_024} fps={FPS_024} width={ANCHO} height={ALTO} />
        <Composition id="h011-sal-agua-hierve" component={SalAgua011} durationInFrames={DUR_011} fps={FPS_011} width={ANCHO} height={ALTO} />
      </Folder>
      <Folder name="en">
        <Composition id="hen-001-phone-rice" component={PhoneRiceEn001} durationInFrames={DUR_EN001} fps={FPS_EN001} width={ANCHO} height={ALTO} />
        <Still id="pen-001-phone-rice" component={PortadaEn001} width={ANCHO} height={ALTO} />
        <Composition id="hen-002-dst-farmers" component={DstFarmersEn002} durationInFrames={DUR_EN002} fps={FPS_EN002} width={ANCHO} height={ALTO} />
        <Still id="pen-002-dst-farmers" component={PortadaEn002} width={ANCHO} height={ALTO} />
        <Composition id="hen-003-fridge-leftovers" component={FridgeLeftoversEn003} durationInFrames={DUR_EN003} fps={FPS_EN003} width={ANCHO} height={ALTO} />
        <Still id="pen-003-fridge-leftovers" component={PortadaEn003} width={ANCHO} height={ALTO} />
        <Composition id="hen-004-sugar-hyper" component={SugarHyperEn004} durationInFrames={DUR_EN004} fps={FPS_EN004} width={ANCHO} height={ALTO} />
        <Still id="pen-004-sugar-hyper" component={PortadaEn004} width={ANCHO} height={ALTO} />
        <Composition id="hen-005-fridge-part-2" component={FridgePart2En005} durationInFrames={DUR_EN005} fps={FPS_EN005} width={ANCHO} height={ALTO} />
        <Still id="pen-005-fridge-part-2" component={PortadaEn005} width={ANCHO} height={ALTO} />
        <Composition id="hen-006-five-second-rule" component={FiveSecondEn006} durationInFrames={DUR_EN006} fps={FPS_EN006} width={ANCHO} height={ALTO} />
        <Still id="pen-006-five-second-rule" component={PortadaEn006} width={ANCHO} height={ALTO} />
        <Composition id="hen-007-flip-steak" component={FlipSteakEn007} durationInFrames={DUR_EN007} fps={FPS_EN007} width={ANCHO} height={ALTO} />
        <Still id="pen-007-flip-steak" component={PortadaEn007} width={ANCHO} height={ALTO} />
        <Composition id="hen-008-wash-chicken" component={WashChickenEn008} durationInFrames={DUR_EN008} fps={FPS_EN008} width={ANCHO} height={ALTO} />
        <Still id="pen-008-wash-chicken" component={PortadaEn008} width={ANCHO} height={ALTO} />
        <Composition id="hen-009-ceiling-fan" component={CeilingFanEn009} durationInFrames={DUR_EN009} fps={FPS_EN009} width={ANCHO} height={ALTO} />
        <Still id="pen-009-ceiling-fan" component={PortadaEn009} width={ANCHO} height={ALTO} />
        <Composition id="hen-010-thermostat-night" component={ThermostatNightEn010} durationInFrames={DUR_EN010} fps={FPS_EN010} width={ANCHO} height={ALTO} />
        <Still id="pen-010-thermostat-night" component={PortadaEn010} width={ANCHO} height={ALTO} />
        <Composition id="hen-011-thaw-counter" component={ThawCounterEn011} durationInFrames={DUR_EN011} fps={FPS_EN011} width={ANCHO} height={ALTO} />
        <Still id="pen-011-thaw-counter" component={PortadaEn011} width={ANCHO} height={ALTO} />
        <Composition id="hen-033-turkey-thaw" component={TurkeyThawEn033} durationInFrames={DUR_EN033} fps={FPS_EN033} width={ANCHO} height={ALTO} />
        <Still id="pen-033-turkey-thaw" component={PortadaEn033} width={ANCHO} height={ALTO} />
        <Composition id="hen-058-refreeze-meat" component={RefreezeEn058} durationInFrames={DUR_EN058} fps={FPS_EN058} width={ANCHO} height={ALTO} />
        <Still id="pen-058-refreeze-meat" component={PortadaEn058} width={ANCHO} height={ALTO} />
        <Composition id="hen-059-generator-garage" component={GeneratorEn059} durationInFrames={DUR_EN059} fps={FPS_EN059} width={ANCHO} height={ALTO} />
        <Still id="pen-059-generator-garage" component={PortadaEn059} width={ANCHO} height={ALTO} />
        <Composition id="hen-060-hot-water-hands" component={HotWaterEn060} durationInFrames={DUR_EN060} fps={FPS_EN060} width={ANCHO} height={ALTO} />
        <Still id="pen-060-hot-water-hands" component={PortadaEn060} width={ANCHO} height={ALTO} />
        <Composition id="hen-061-cold-phone" component={ColdPhoneEn061} durationInFrames={DUR_EN061} fps={FPS_EN061} width={ANCHO} height={ALTO} />
        <Still id="pen-061-cold-phone" component={PortadaEn061} width={ANCHO} height={ALTO} />
        <Composition id="hen-066-oven-heat" component={OvenHeatEn066} durationInFrames={DUR_EN066} fps={FPS_EN066} width={ANCHO} height={ALTO} />
        <Still id="pen-066-oven-heat" component={PortadaEn066} width={ANCHO} height={ALTO} />
        <Composition id="hen-067-windshield-ice" component={WindshieldIceEn067} durationInFrames={DUR_EN067} fps={FPS_EN067} width={ANCHO} height={ALTO} />
        <Still id="pen-067-windshield-ice" component={PortadaEn067} width={ANCHO} height={ALTO} />
        <Composition id="hen-068-raw-dough" component={RawDoughEn068} durationInFrames={DUR_EN068} fps={FPS_EN068} width={ANCHO} height={ALTO} />
        <Still id="pen-068-raw-dough" component={PortadaEn068} width={ANCHO} height={ALTO} />
        <Composition id="hen-069-eight-glasses" component={EightGlassesEn069} durationInFrames={DUR_EN069} fps={FPS_EN069} width={ANCHO} height={ALTO} />
        <Still id="pen-069-eight-glasses" component={PortadaEn069} width={ANCHO} height={ALTO} />
        <Composition id="hen-071-car-seat-coat" component={CarSeatCoatEn071} durationInFrames={DUR_EN071} fps={FPS_EN071} width={ANCHO} height={ALTO} />
        <Still id="pen-071-car-seat-coat" component={PortadaEn071} width={ANCHO} height={ALTO} />
        <Composition id="hen-072-dryer-lint" component={DryerLintEn072} durationInFrames={DUR_EN072} fps={FPS_EN072} width={ANCHO} height={ALTO} />
        <Still id="pen-072-dryer-lint" component={PortadaEn072} width={ANCHO} height={ALTO} />
        <Composition id="hen-073-soda-pop-coke" component={SodaPopCokeEn073} durationInFrames={DUR_EN073} fps={FPS_EN073} width={ANCHO} height={ALTO} />
        <Still id="pen-073-soda-pop-coke" component={PortadaEn073} width={ANCHO} height={ALTO} />
        <Composition id="hen-074-poinsettia" component={PoinsettiaEn074} durationInFrames={DUR_EN074} fps={FPS_EN074} width={ANCHO} height={ALTO} />
        <Still id="pen-074-poinsettia" component={PortadaEn074} width={ANCHO} height={ALTO} />
        <Composition id="hen-075-tire-pressure-cold" component={NeumaticoEn075} durationInFrames={DUR_EN075} fps={FPS_EN075} width={ANCHO} height={ALTO} />
        <Still id="pen-075-tire-pressure-cold" component={PortadaEn075} width={ANCHO} height={ALTO} />
        <Composition id="hen-076-best-by-date" component={EnvaseEn076} durationInFrames={DUR_EN076} fps={FPS_EN076} width={ANCHO} height={ALTO} />
        <Still id="pen-076-best-by-date" component={PortadaEn076} width={ANCHO} height={ALTO} />
        <Composition id="hen-077-burn-butter" component={QuemaduraEn077} durationInFrames={DUR_EN077} fps={FPS_EN077} width={ANCHO} height={ALTO} />
        <Still id="pen-077-burn-butter" component={PortadaEn077} width={ANCHO} height={ALTO} />
        <Composition id="hen-078-charge-overnight"component={CargaNocheEn078} durationInFrames={DUR_EN078} fps={FPS_EN078} width={ANCHO} height={ALTO} />
        <Still id="pen-078-charge-overnight" component={PortadaEn078} width={ANCHO} height={ALTO} />
        <Composition id="hen-079-fireplace-ashes" component={FireplaceAshesEn079} durationInFrames={DUR_EN079} fps={FPS_EN079} width={ANCHO} height={ALTO} />
        <Still id="pen-079-fireplace-ashes" component={PortadaEn079} width={ANCHO} height={ALTO} />
        <Composition id="hen-080-bogo-half-off"component={BogoEn080} durationInFrames={DUR_EN080} fps={FPS_EN080} width={ANCHO} height={ALTO} />
        <Still id="pen-080-bogo-half-off" component={PortadaEn080} width={ANCHO} height={ALTO} />
        <Composition id="hen-081-ice-thickness" component={IceThicknessEn081} durationInFrames={DUR_EN081} fps={FPS_EN081} width={ANCHO} height={ALTO} />
        <Still id="pen-081-ice-thickness" component={PortadaEn081} width={ANCHO} height={ALTO} />
        <Composition id="hen-082-foggy-windshield" component={FoggyWindshieldEn082} durationInFrames={DUR_EN082} fps={FPS_EN082} width={ANCHO} height={ALTO} />
        <Still id="pen-082-foggy-windshield" component={PortadaEn082} width={ANCHO} height={ALTO} />
        <Composition id="hen-083-snow-tailpipe" component={SnowTailpipeEn083} durationInFrames={DUR_EN083} fps={FPS_EN083} width={ANCHO} height={ALTO} />
        <Still id="pen-083-snow-tailpipe" component={PortadaEn083} width={ANCHO} height={ALTO} />
        <Composition id="hen-084-burger-color" component={BurgerColorEn084} durationInFrames={DUR_EN084} fps={FPS_EN084} width={ANCHO} height={ALTO} />
        <Still id="pen-084-burger-color" component={PortadaEn084} width={ANCHO} height={ALTO} />
        <Composition id="hen-085-pre-rinse-dishes" component={PreRinseDishesEn085} durationInFrames={DUR_EN085} fps={FPS_EN085} width={ANCHO} height={ALTO} />
        <Still id="pen-085-pre-rinse-dishes" component={PortadaEn085} width={ANCHO} height={ALTO} />
        <Composition id="hen-086-microwave-tub" component={MicrowaveTubEn086} durationInFrames={DUR_EN086} fps={FPS_EN086} width={ANCHO} height={ALTO} />
        <Still id="pen-086-microwave-tub" component={PortadaEn086} width={ANCHO} height={ALTO} />
        <Composition id="hen-087-unit-price" component={PrecioUnidadEn087} durationInFrames={DUR_EN087} fps={FPS_EN087} width={ANCHO} height={ALTO} />
        <Still id="pen-087-unit-price" component={PortadaEn087} width={ANCHO} height={ALTO} />
        <Composition id="hen-095-baking-pan" component={MoldesEn095} durationInFrames={DUR_EN095} fps={FPS_EN095} width={ANCHO} height={ALTO} />
        <Still id="pen-095-baking-pan" component={PortadaEn095} width={ANCHO} height={ALTO} />
        <Composition id="hen-096-moldy-cheese" component={MoldyCheeseEn096} durationInFrames={DUR_EN096} fps={FPS_EN096} width={ANCHO} height={ALTO} />
        <Still id="pen-096-moldy-cheese" component={PortadaEn096} width={ANCHO} height={ALTO} />
        <Composition id="hen-097-premium-gas" component={PremiumEn097} durationInFrames={DUR_EN097} fps={FPS_EN097} width={ANCHO} height={ALTO} />
        <Still id="pen-097-premium-gas" component={PortadaEn097} width={ANCHO} height={ALTO} />
        <Composition id="hen-098-geminids" component={GeminidsEn098} durationInFrames={DUR_EN098} fps={FPS_EN098} width={ANCHO} height={ALTO} />
        <Still id="pen-098-geminids" component={PortadaEn098} width={ANCHO} height={ALTO} />
        <Composition id="hen-099-tv-close" component={TeleEn099} durationInFrames={DUR_EN099} fps={FPS_EN099} width={ANCHO} height={ALTO} />
        <Still id="pen-099-tv-close" component={PortadaEn099} width={ANCHO} height={ALTO} />
        <Composition id="hen-100-sub-hoagie-hero" component={SubHoagieHeroEn100} durationInFrames={DUR_EN100} fps={FPS_EN100} width={ANCHO} height={ALTO} />
        <Still id="pen-100-sub-hoagie-hero" component={PortadaEn100} width={ANCHO} height={ALTO} />
        <Composition id="hen-101-phone-at-pump" component={PhonePumpEn101} durationInFrames={DUR_EN101} fps={FPS_EN101} width={ANCHO} height={ALTO} />
        <Still id="pen-101-phone-at-pump" component={PortadaEn101} width={ANCHO} height={ALTO} />
        <Composition id="hen-102-sneakers-tennis" component={SneakersTennisEn102} durationInFrames={DUR_EN102} fps={FPS_EN102} width={ANCHO} height={ALTO} />
        <Still id="pen-102-sneakers-tennis" component={PortadaEn102} width={ANCHO} height={ALTO} />
        <Composition id="hen-105-firefly-bug" component={FireflyBugEn105} durationInFrames={DUR_EN105} fps={FPS_EN105} width={ANCHO} height={ALTO} />
        <Still id="pen-105-firefly-bug" component={PortadaEn105} width={ANCHO} height={ALTO} />
        <Composition id="hen-103-oil-change" component={OilChangeEn103} durationInFrames={DUR_EN103} fps={FPS_EN103} width={ANCHO} height={ALTO} />
        <Still id="pen-103-oil-change" component={PortadaEn103} width={ANCHO} height={ALTO} />
        <Composition id="hen-104-carrots-eyes" component={CarrotsEyesEn104} durationInFrames={DUR_EN104} fps={FPS_EN104} width={ANCHO} height={ALTO} />
        <Still id="pen-104-carrots-eyes" component={PortadaEn104} width={ANCHO} height={ALTO} />
        <Composition id="hen-106-dim-light-reading" component={DimLightEn106} durationInFrames={DUR_EN106} fps={FPS_EN106} width={ANCHO} height={ALTO} />
        <Still id="pen-106-dim-light-reading" component={PortadaEn106} width={ANCHO} height={ALTO} />
        <Composition id="hen-107-shaving-thicker" component={ShavingThickerEn107} durationInFrames={DUR_EN107} fps={FPS_EN107} width={ANCHO} height={ALTO} />
        <Still id="pen-107-shaving-thicker" component={PortadaEn107} width={ANCHO} height={ALTO} />
        <Composition id="hen-108-solstice-sunset" component={SolsticeEn108} durationInFrames={DUR_EN108} fps={FPS_EN108} width={ANCHO} height={ALTO} />
        <Still id="pen-108-solstice-sunset" component={PortadaEn108} width={ANCHO} height={ALTO} />
        <Composition id="hen-109-lightning-twice" component={LightningTwiceEn109} durationInFrames={DUR_EN109} fps={FPS_EN109} width={ANCHO} height={ALTO} />
        <Still id="pen-109-lightning-twice" component={PortadaEn109} width={ANCHO} height={ALTO} />
        <Composition id="hen-110-flight-canceled" component={FlightCanceledEn110} durationInFrames={DUR_EN110} fps={FPS_EN110} width={ANCHO} height={ALTO} />
        <Still id="pen-110-flight-canceled" component={PortadaEn110} width={ANCHO} height={ALTO} />
        <Composition id="hen-111-stuck-in-snow" component={StuckInSnowEn111} durationInFrames={DUR_EN111} fps={FPS_EN111} width={ANCHO} height={ALTO} />
        <Still id="pen-111-stuck-in-snow" component={PortadaEn111} width={ANCHO} height={ALTO} />
        <Composition id="hen-112-eggnog-booze" component={EggnogBoozeEn112} durationInFrames={DUR_EN112} fps={FPS_EN112} width={ANCHO} height={ALTO} />
        <Still id="pen-112-eggnog-booze" component={PortadaEn112} width={ANCHO} height={ALTO} />
        <Composition id="hen-113-moon-illusion" component={MoonIllusionEn113} durationInFrames={DUR_EN113} fps={FPS_EN113} width={ANCHO} height={ALTO} />
        <Still id="pen-113-moon-illusion" component={PortadaEn113} width={ANCHO} height={ALTO} />
        <Composition id="hen-114-christmas-leftovers" component={ChristmasHamEn114} durationInFrames={DUR_EN114} fps={FPS_EN114} width={ANCHO} height={ALTO} />
        <Still id="pen-114-christmas-leftovers" component={PortadaEn114} width={ANCHO} height={ALTO} />
        <Composition id="hen-115-wrapping-paper-fire" component={WrappingPaperEn115} durationInFrames={DUR_EN115} fps={FPS_EN115} width={ANCHO} height={ALTO} />
        <Still id="pen-115-wrapping-paper-fire" component={PortadaEn115} width={ANCHO} height={ALTO} />
        <Composition id="hen-116-gift-returns" component={GiftReturnsEn116} durationInFrames={DUR_EN116} fps={FPS_EN116} width={ANCHO} height={ALTO} />
        <Still id="pen-116-gift-returns" component={PortadaEn116} width={ANCHO} height={ALTO} />
        <Composition id="hen-117-champagne-cork" component={ChampagneCorkEn117} durationInFrames={DUR_EN117} fps={FPS_EN117} width={ANCHO} height={ALTO} />
        <Still id="pen-117-champagne-cork" component={PortadaEn117} width={ANCHO} height={ALTO} />
        <Composition id="hen-118-noreaster-name" component={NoreasterNameEn118} durationInFrames={DUR_EN118} fps={FPS_EN118} width={ANCHO} height={ALTO} />
        <Still id="pen-118-noreaster-name" component={PortadaEn118} width={ANCHO} height={ALTO} />
        <Composition id="hen-119-coffee-sober" component={CoffeeSoberEn119} durationInFrames={DUR_EN119} fps={FPS_EN119} width={ANCHO} height={ALTO} />
        <Still id="pen-119-coffee-sober" component={PortadaEn119} width={ANCHO} height={ALTO} />
        <Composition id="hen-120-sparkler-heat" component={SparklerHeatEn120} durationInFrames={DUR_EN120} fps={FPS_EN120} width={ANCHO} height={ALTO} />
        <Still id="pen-120-sparkler-heat" component={PortadaEn120} width={ANCHO} height={ALTO} />
        <Composition id="hen-121-lucky-new-year" component={LuckyNewYearEn121} durationInFrames={DUR_EN121} fps={FPS_EN121} width={ANCHO} height={ALTO} />
        <Still id="pen-121-lucky-new-year" component={PortadaEn121} width={ANCHO} height={ALTO} />
        <Composition id="hen-122-blizzard-snow" component={BlizzardSnowEn122} durationInFrames={DUR_EN122} fps={FPS_EN122} width={ANCHO} height={ALTO} />
        <Still id="pen-122-blizzard-snow" component={PortadaEn122} width={ANCHO} height={ALTO} />
        <Composition id="hen-123-fireworks-dog" component={FireworksDogEn123} durationInFrames={DUR_EN123} fps={FPS_EN123} width={ANCHO} height={ALTO} />
        <Still id="pen-123-fireworks-dog" component={PortadaEn123} width={ANCHO} height={ALTO} />
        <Composition id="hen-124-beer-before-liquor" component={BeerLiquorEn124} durationInFrames={DUR_EN124} fps={FPS_EN124} width={ANCHO} height={ALTO} />
        <Still id="pen-124-beer-before-liquor" component={PortadaEn124} width={ANCHO} height={ALTO} />
        <Composition id="hen-125-midnight-grapes" component={GrapesEn125} durationInFrames={DUR_EN125} fps={FPS_EN125} width={ANCHO} height={ALTO} />
        <Still id="pen-125-midnight-grapes" component={PortadaEn125} width={ANCHO} height={ALTO} />
        <Composition id="hen-126-tree-still-up" component={TreeStillUpEn126} durationInFrames={DUR_EN126} fps={FPS_EN126} width={ANCHO} height={ALTO} />
        <Still id="pen-126-tree-still-up" component={PortadaEn126} width={ANCHO} height={ALTO} />
        <Composition id="hen-127-champagne-spoon" component={ChampagneSpoonEn127} durationInFrames={DUR_EN127} fps={FPS_EN127} width={ANCHO} height={ALTO} />
        <Still id="pen-127-champagne-spoon" component={PortadaEn127} width={ANCHO} height={ALTO} />
        <Composition id="hen-128-habit-21-days" component={HabitDaysEn128} durationInFrames={DUR_EN128} fps={FPS_EN128} width={ANCHO} height={ALTO} />
        <Still id="pen-128-habit-21-days" component={PortadaEn128} width={ANCHO} height={ALTO} />
        <Composition id="hen-129-quadrantids-dawn" component={QuadrantidsEn129} durationInFrames={DUR_EN129} fps={FPS_EN129} width={ANCHO} height={ALTO} />
        <Still id="pen-129-quadrantids-dawn" component={PortadaEn129} width={ANCHO} height={ALTO} />
        <Composition id="hen-088-shower-gallons" component={ShowerGallonsEn088} durationInFrames={DUR_EN088} fps={FPS_EN088} width={ANCHO} height={ALTO} />
        <Still id="pen-088-shower-gallons" component={PortadaEn088} width={ANCHO} height={ALTO} />
        <Composition id="hen-089-flood-turn-around" component={FloodTurnAroundEn089} durationInFrames={DUR_EN089} fps={FPS_EN089} width={ANCHO} height={ALTO} />
        <Still id="pen-089-flood-turn-around" component={PortadaEn089} width={ANCHO} height={ALTO} />
        <Composition id="hen-090-grease-fire" component={GreaseFireEn090} durationInFrames={DUR_EN090} fps={FPS_EN090} width={ANCHO} height={ALTO} />
        <Still id="pen-090-grease-fire" component={PortadaEn090} width={ANCHO} height={ALTO} />
        <Composition id="hen-091-honey-babies" component={HoneyBabiesEn091} durationInFrames={DUR_EN091} fps={FPS_EN091} width={ANCHO} height={ALTO} />
        <Still id="pen-091-honey-babies" component={PortadaEn091} width={ANCHO} height={ALTO} />
        <Composition id="hen-092-water-heater" component={WaterHeaterEn092} durationInFrames={DUR_EN092} fps={FPS_EN092} width={ANCHO} height={ALTO} />
        <Still id="pen-092-water-heater" component={PortadaEn092} width={ANCHO} height={ALTO} />
        <Composition id="hen-093-tire-tread" component={TireTreadEn093} durationInFrames={DUR_EN093} fps={FPS_EN093} width={ANCHO} height={ALTO} />
        <Still id="pen-093-tire-tread" component={PortadaEn093} width={ANCHO} height={ALTO} />
        <Composition id="hen-094-dog-paws-salt" component={DogPawsSaltEn094} durationInFrames={DUR_EN094} fps={FPS_EN094} width={ANCHO} height={ALTO} />
        <Still id="pen-094-dog-paws-salt" component={PortadaEn094} width={ANCHO} height={ALTO} />
        <Composition id="hen-070-bridge-ice" component={BridgeIceEn070} durationInFrames={DUR_EN070} fps={FPS_EN070} width={ANCHO} height={ALTO} />
        <Still id="pen-070-bridge-ice" component={PortadaEn070} width={ANCHO} height={ALTO} />
        <Composition id="hen-034-alcohol-cook-off"component={AlcoholEn034} durationInFrames={DUR_EN034} fps={FPS_EN034} width={ANCHO} height={ALTO} />
        <Still id="pen-034-alcohol-cook-off" component={PortadaEn034} width={ANCHO} height={ALTO} />
        <Composition id="hen-035-turkey-stuffing" component={StuffingEn035} durationInFrames={DUR_EN035} fps={FPS_EN035} width={ANCHO} height={ALTO} />
        <Still id="pen-035-turkey-stuffing" component={PortadaEn035} width={ANCHO} height={ALTO} />
        <Composition id="hen-036-phantom-charger" component={PhantomEn036} durationInFrames={DUR_EN036} fps={FPS_EN036} width={ANCHO} height={ALTO} />
        <Still id="pen-036-phantom-charger" component={PortadaEn036} width={ANCHO} height={ALTO} />
        <Composition id="hen-037-swallowed-gum" component={GumEn037} durationInFrames={DUR_EN037} fps={FPS_EN037} width={ANCHO} height={ALTO} />
        <Still id="pen-037-swallowed-gum" component={PortadaEn037} width={ANCHO} height={ALTO} />
        <Composition id="hen-041-pasta-oil" component={PastaOilEn041} durationInFrames={DUR_EN041} fps={FPS_EN041} width={ANCHO} height={ALTO} />
        <Still id="pen-041-pasta-oil" component={PortadaEn041} width={ANCHO} height={ALTO} />
        <Composition id="hen-042-frozen-pipes" component={FrozenPipesEn042} durationInFrames={DUR_EN042} fps={FPS_EN042} width={ANCHO} height={ALTO} />
        <Still id="pen-042-frozen-pipes" component={PortadaEn042} width={ANCHO} height={ALTO} />
        <Composition id="hen-043-coffee-math" component={CoffeeMathEn043} durationInFrames={DUR_EN043} fps={FPS_EN043} width={ANCHO} height={ALTO} />
        <Still id="pen-043-coffee-math" component={PortadaEn043} width={ANCHO} height={ALTO} />
        <Composition id="hen-050-stacked-discounts" component={StackedDiscountsEn050} durationInFrames={DUR_EN050} fps={FPS_EN050} width={ANCHO} height={ALTO} />
        <Still id="pen-050-stacked-discounts" component={PortadaEn050} width={ANCHO} height={ALTO} />
        <Composition id="hen-051-reheated-rice" component={ReheatedRiceEn051} durationInFrames={DUR_EN051} fps={FPS_EN051} width={ANCHO} height={ALTO} />
        <Still id="pen-051-reheated-rice" component={PortadaEn051} width={ANCHO} height={ALTO} />
        <Composition id="hen-044-wet-hair" component={WetHairEn044} durationInFrames={DUR_EN044} fps={FPS_EN044} width={ANCHO} height={ALTO} />
        <Still id="pen-044-wet-hair" component={PortadaEn044} width={ANCHO} height={ALTO} />
        <Composition id="hen-045-car-warmup" component={CarWarmupEn045} durationInFrames={DUR_EN045} fps={FPS_EN045} width={ANCHO} height={ALTO} />
        <Still id="pen-045-car-warmup" component={PortadaEn045} width={ANCHO} height={ALTO} />
        <Composition id="hen-046-wind-chill" component={WindChillEn046} durationInFrames={DUR_EN046} fps={FPS_EN046} width={ANCHO} height={ALTO} />
        <Still id="pen-046-wind-chill" component={PortadaEn046} width={ANCHO} height={ALTO} />
        <Composition id="hen-053-first-frost" component={FirstFrostEn053} durationInFrames={DUR_EN053} fps={FPS_EN053} width={ANCHO} height={ALTO} />
        <Still id="pen-053-first-frost" component={PortadaEn053} width={ANCHO} height={ALTO} />
        <Composition id="hen-052-cloudy-sunscreen" component={CloudySunscreenEn052} durationInFrames={DUR_EN052} fps={FPS_EN052} width={ANCHO} height={ALTO} />
        <Still id="pen-052-cloudy-sunscreen" component={PortadaEn052} width={ANCHO} height={ALTO} />
        <Composition id="hen-047-dog-people-food" component={DogPeopleFoodEn047} durationInFrames={DUR_EN047} fps={FPS_EN047} width={ANCHO} height={ALTO} />
        <Still id="pen-047-dog-people-food" component={PortadaEn047} width={ANCHO} height={ALTO} />
        <Composition id="hen-048-eggs-fridge" component={EggsFridgeEn048} durationInFrames={DUR_EN048} fps={FPS_EN048} width={ANCHO} height={ALTO} />
        <Still id="pen-048-eggs-fridge" component={PortadaEn048} width={ANCHO} height={ALTO} />
        <Composition id="hen-049-space-heater" component={SpaceHeaterEn049} durationInFrames={DUR_EN049} fps={FPS_EN049} width={ANCHO} height={ALTO} />
        <Still id="pen-049-space-heater" component={PortadaEn049} width={ANCHO} height={ALTO} />
        <Composition id="hen-054-tree-lights" component={TreeLightsEn054} durationInFrames={DUR_EN054} fps={FPS_EN054} width={ANCHO} height={ALTO} />
        <Still id="pen-054-tree-lights" component={PortadaEn054} width={ANCHO} height={ALTO} />
        <Composition id="hen-055-salt-ice" component={SaltIceEn055} durationInFrames={DUR_EN055} fps={FPS_EN055} width={ANCHO} height={ALTO} />
        <Still id="pen-055-salt-ice" component={PortadaEn055} width={ANCHO} height={ALTO} />
        <Composition id="hen-062-winter-watch-warning" component={WinterWatchEn062} durationInFrames={DUR_EN062} fps={FPS_EN062} width={ANCHO} height={ALTO} />
        <Still id="pen-062-winter-watch-warning" component={PortadaEn062} width={ANCHO} height={ALTO} />
        <Composition id="hen-063-fridge-temp" component={FridgeTempEn063} durationInFrames={DUR_EN063} fps={FPS_EN063} width={ANCHO} height={ALTO} />
        <Still id="pen-063-fridge-temp" component={PortadaEn063} width={ANCHO} height={ALTO} />
        <Composition id="hen-064-gift-card-scam" component={GiftCardScamEn064} durationInFrames={DUR_EN064} fps={FPS_EN064} width={ANCHO} height={ALTO} />
        <Still id="pen-064-gift-card-scam" component={PortadaEn064} width={ANCHO} height={ALTO} />
        <Composition id="hen-065-pizza-size" component={PizzaSizeEn065} durationInFrames={DUR_EN065} fps={FPS_EN065} width={ANCHO} height={ALTO} />
        <Still id="pen-065-pizza-size" component={PortadaEn065} width={ANCHO} height={ALTO} />
        <Composition id="hen-056-smoke-alarm" component={SmokeAlarmEn056} durationInFrames={DUR_EN056} fps={FPS_EN056} width={ANCHO} height={ALTO} />
        <Still id="pen-056-smoke-alarm" component={PortadaEn056} width={ANCHO} height={ALTO} />
        <Composition id="hen-057-tip-math" component={TipMathEn057} durationInFrames={DUR_EN057} fps={FPS_EN057} width={ANCHO} height={ALTO} />
        <Still id="pen-057-tip-math" component={PortadaEn057} width={ANCHO} height={ALTO} />
        <Composition id="hen-012-thunder-count" component={ThunderCountEn012} durationInFrames={DUR_EN012} fps={FPS_EN012} width={ANCHO} height={ALTO} />
        <Still id="pen-012-thunder-count" component={PortadaEn012} width={ANCHO} height={ALTO} />
        <Composition id="hen-013-searing-juices" component={SearingJuicesEn013} durationInFrames={DUR_EN013} fps={FPS_EN013} width={ANCHO} height={ALTO} />
        <Still id="pen-013-searing-juices" component={PortadaEn013} width={ANCHO} height={ALTO} />
        <Composition id="hen-014-birthday-pairs" component={BirthdayPairsEn014} durationInFrames={DUR_EN014} fps={FPS_EN014} width={ANCHO} height={ALTO} />
        <Still id="pen-014-birthday-pairs" component={PortadaEn014} width={ANCHO} height={ALTO} />
        <Composition id="hen-015-rain-smell" component={RainSmellEn015} durationInFrames={DUR_EN015} fps={FPS_EN015} width={ANCHO} height={ALTO} />
        <Still id="pen-015-rain-smell" component={PortadaEn015} width={ANCHO} height={ALTO} />
        <Composition id="hen-016-too-cold-snow" component={TooColdSnowEn016} durationInFrames={DUR_EN016} fps={FPS_EN016} width={ANCHO} height={ALTO} />
        <Still id="pen-016-too-cold-snow" component={PortadaEn016} width={ANCHO} height={ALTO} />
        <Composition id="hen-017-heat-head" component={HeatHeadEn017} durationInFrames={DUR_EN017} fps={FPS_EN017} width={ANCHO} height={ALTO} />
        <Still id="pen-017-heat-head" component={PortadaEn017} width={ANCHO} height={ALTO} />
        <Composition id="hen-018-storm-cooldown" component={StormCooldownEn018} durationInFrames={DUR_EN018} fps={FPS_EN018} width={ANCHO} height={ALTO} />
        <Still id="pen-018-storm-cooldown" component={PortadaEn018} width={ANCHO} height={ALTO} />
        <Composition id="hen-019-knuckle-crack" component={KnuckleCrackEn019} durationInFrames={DUR_EN019} fps={FPS_EN019} width={ANCHO} height={ALTO} />
        <Still id="pen-019-knuckle-crack" component={PortadaEn019} width={ANCHO} height={ALTO} />
        <Composition id="hen-020-ac-sixty" component={AcSixtyEn020} durationInFrames={DUR_EN020} fps={FPS_EN020} width={ANCHO} height={ALTO} />
        <Still id="pen-020-ac-sixty" component={PortadaEn020} width={ANCHO} height={ALTO} />
        <Composition id="hen-021-other-line" component={OtherLineEn021} durationInFrames={DUR_EN021} fps={FPS_EN021} width={ANCHO} height={ALTO} />
        <Still id="pen-021-other-line" component={PortadaEn021} width={ANCHO} height={ALTO} />
        <Composition id="hen-022-power-outage-fridge" component={PowerOutageEn022} durationInFrames={DUR_EN022} fps={FPS_EN022} width={ANCHO} height={ALTO} />
        <Still id="pen-022-power-outage-fridge" component={PortadaEn022} width={ANCHO} height={ALTO} />
        <Composition id="hen-023-package-text" component={PackageTextEn023} durationInFrames={DUR_EN023} fps={FPS_EN023} width={ANCHO} height={ALTO} />
        <Still id="pen-023-package-text" component={PortadaEn023} width={ANCHO} height={ALTO} />
        <Composition id="hen-024-heat-index" component={HeatIndexEn024} durationInFrames={DUR_EN024} fps={FPS_EN024} width={ANCHO} height={ALTO} />
        <Still id="pen-024-heat-index" component={PortadaEn024} width={ANCHO} height={ALTO} />
        <Composition id="hen-025-dog-hot-car" component={DogHotCarEn025} durationInFrames={DUR_EN025} fps={FPS_EN025} width={ANCHO} height={ALTO} />
        <Still id="pen-025-dog-hot-car" component={PortadaEn025} width={ANCHO} height={ALTO} />
        <Composition id="hen-038-lake-effect-snow" component={LakeEffectSnowEn038} durationInFrames={DUR_EN038} fps={FPS_EN038} width={ANCHO} height={ALTO} />
        <Still id="pen-038-lake-effect-snow" component={PortadaEn038} width={ANCHO} height={ALTO} />
        <Composition id="hen-039-polar-vortex" component={PolarVortexEn039} durationInFrames={DUR_EN039} fps={FPS_EN039} width={ANCHO} height={ALTO} />
        <Still id="pen-039-polar-vortex" component={PortadaEn039} width={ANCHO} height={ALTO} />
        <Composition id="hen-040-powerball-odds" component={PowerballOddsEn040} durationInFrames={DUR_EN040} fps={FPS_EN040} width={ANCHO} height={ALTO} />
        <Still id="pen-040-powerball-odds" component={PortadaEn040} width={ANCHO} height={ALTO} />
        <Composition id="hen-026-el-nino-winter"component={ElNinoWinterEn026} durationInFrames={DUR_EN026} fps={FPS_EN026} width={ANCHO} height={ALTO} />
        <Still id="pen-026-el-nino-winter" component={PortadaEn026} width={ANCHO} height={ALTO} />
        <Composition id="hen-027-bleach-vinegar" component={BleachVinegarEn027} durationInFrames={DUR_EN027} fps={FPS_EN027} width={ANCHO} height={ALTO} />
        <Still id="pen-027-bleach-vinegar" component={PortadaEn027} width={ANCHO} height={ALTO} />
        <Composition id="hen-028-turkey-sleepy" component={TurkeySleepyEn028} durationInFrames={DUR_EN028} fps={FPS_EN028} width={ANCHO} height={ALTO} />
        <Still id="pen-028-turkey-sleepy" component={PortadaEn028} width={ANCHO} height={ALTO} />
        <Composition id="hen-029-swim-after-eating" component={SwimAfterEatingEn029} durationInFrames={DUR_EN029} fps={FPS_EN029} width={ANCHO} height={ALTO} />
        <Still id="pen-029-swim-after-eating" component={PortadaEn029} width={ANCHO} height={ALTO} />
        <Composition id="hen-030-violent-games" component={ViolentGamesEn030} durationInFrames={DUR_EN030} fps={FPS_EN030} width={ANCHO} height={ALTO} />
        <Still id="pen-030-violent-games" component={PortadaEn030} width={ANCHO} height={ALTO} />
        <Composition id="hen-031-gta-vice-city" component={GtaViceCityEn031} durationInFrames={DUR_EN031} fps={FPS_EN031} width={ANCHO} height={ALTO} />
        <Still id="pen-031-gta-vice-city" component={PortadaEn031} width={ANCHO} height={ALTO} />
        <Composition id="hen-032-gta-13-years" component={GtaThirteenEn032} durationInFrames={DUR_EN032} fps={FPS_EN032} width={ANCHO} height={ALTO} />
        <Still id="pen-032-gta-13-years" component={PortadaEn032} width={ANCHO} height={ALTO} />
      </Folder>
      <Folder name="carruseles">
        <Still id="carrusel" component={CarruselPlaca} width={ANCHO_C} height={ALTO_C} defaultProps={{ datos: { origen: [], placas: [{ tipo: "cierre", texto: "placa de prueba" }] }, i: 0 }} />
      </Folder>
      <Folder name="portadas">
        <Still id="p001-heladera" component={Portada001} width={ANCHO} height={ALTO} />
        <Still id="p002-corte-digestion" component={Portada002} width={ANCHO} height={ALTO} />
        <Still id="p003-vuelta-carne" component={Portada003} width={ANCHO} height={ALTO} />
        <Still id="p004-olor-a-lluvia" component={Portada004} width={ANCHO} height={ALTO} />
        <Still id="p005-granizo-calor" component={Portada005} width={ANCHO} height={ALTO} />
        <Still id="p006-army-bomb" component={Portada006} width={ANCHO} height={ALTO} />
        <Still id="p007-bts-13-anios" component={Portada007} width={ANCHO} height={ALTO} />
        <Still id="p008-aire-en-17" component={Portada008} width={ANCHO} height={ALTO} />
        <Still id="p009-ventilador-pieza-vacia" component={Portada009} width={ANCHO} height={ALTO} />
        <Still id="p012-lavar-pollo" component={Portada012} width={ANCHO} height={ALTO} />
        <Still id="p014-celular-arroz" component={Portada014} width={ANCHO} height={ALTO} />
        <Still id="p015-descongelar-mesada" component={Portada015} width={ANCHO} height={ALTO} />
        <Still id="p016-el-nino-clima" component={Portada016} width={ANCHO} height={ALTO} />
        <Still id="p017-paradoja-cumpleanos" component={Portada017} width={ANCHO} height={ALTO} />
        <Still id="p018-rayo-trueno" component={Portada018} width={ANCHO} height={ALTO} />
        <Still id="p018-refresca-tormenta" component={Portada018R} width={ANCHO} height={ALTO} />
        <Still id="p019-sensacion-termica" component={Portada019} width={ANCHO} height={ALTO} />
        <Still id="p021-heladera-parte-2" component={Portada021} width={ANCHO} height={ALTO} />
        <Still id="p022-colectivo-de-a-dos" component={Portada022} width={ANCHO} height={ALTO} />
        <Still id="p020-pava-se-corta" component={Portada020} width={ANCHO} height={ALTO} />
        <Still id="p025-noquis-del-29" component={Portada025} width={ANCHO} height={ALTO} />        <Still id="p027-bondi-de-brasil" component={Portada027} width={ANCHO} height={ALTO} />
        <Still id="p028-yerba-por-ano" component={Portada028} width={ANCHO} height={ALTO} />
        <Still id="p029-cataratas-por-segundo" component={Portada029} width={ANCHO} height={ALTO} />
        <Still id="p030-fila-del-super" component={Portada030} width={ANCHO} height={ALTO} />
        <Still id="p031-murcielago-ciego" component={Portada031} width={ANCHO} height={ALTO} />
        <Still id="p013-alcohol-calor" component={Portada013} width={ANCHO} height={ALTO} />
        <Still id="p026-mediodia-hora-corrida" component={Portada026} width={ANCHO} height={ALTO} />
        <Still id="p010-rayo-mismo-lugar" component={Portada010} width={ANCHO} height={ALTO} />
        <Still id="p023-perros-colores" component={Portada023} width={ANCHO} height={ALTO} />
        <Still id="p024-granizo-corto" component={Portada024} width={ANCHO} height={ALTO} />
        <Still id="p011-sal-agua-hierve" component={Portada011} width={ANCHO} height={ALTO} />
      </Folder>
      {/* plan B (sin Claude): herramientas/plan_b.py le pasa las escenas con --props */}
      <Folder name="planb">
        <Composition id="plantilla" component={Plantilla} durationInFrames={300} fps={30} width={ANCHO} height={ALTO}
          defaultProps={{ slug: "005-granizo-calor", escenas: [] } as PropsPlantilla} calculateMetadata={calcularPlantilla} />
        <Still id="plantillaPortada" component={PortadaPlantilla} width={ANCHO} height={ALTO}
          defaultProps={{ slug: "", escenas: [], portada: { arriba: "¿pregunta?", grande: "respuesta", sello: "DATO", objeto: "sol" } } as PropsPlantilla} />
      </Folder>
      <Folder name="taller">
        <Still id="taller" component={Taller} width={1600} height={1000} />
        <Still id="catalogo" component={Catalogo} width={2400} height={1600} />
        <Still id="tallerMapa" component={TallerMapa} width={ANCHO} height={ALTO} />
        <Still id="bannerYT" component={BannerYT} width={2560} height={1440} />
        <Still id="bannerYTGuia" component={BannerYTGuia} width={2560} height={1440} />
      </Folder>
      <Folder name="prototipos">
        <Still id="protoB" component={PrototipoB} width={ANCHO} height={ALTO} />
        <Still id="protoC" component={PrototipoC} width={ANCHO} height={ALTO} />
      </Folder>
    </>
  );
};

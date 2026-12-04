# Топ-100 мест Сенегала — карта

Статический сайт (GitHub Pages): 100 мест Сенегала на карте OpenStreetMap с фото, GPS, рейтингами TripAdvisor / Google / собственным и средним арифметическим. Весь интерфейс на русском.

- карта: [Leaflet](https://leafletjs.com) 1.9.4 + Leaflet.markercluster 1.5.3 (CDN jsDelivr), плитки OpenStreetMap, масштаб до 19;
- маркеры: цвет рамки — категория, размер — среднее (9–10 → радиус 27 px, 8–8,9 → 18, 7–7,9 → 9, ниже 7 → 5,5; выбранный ×1,5);
- «стирание» мест в общем списке `data/erased.json` (через `/api/erased`, одинаково на всех устройствах); в `localStorage` (`senegal-top100-struck-v1`) остаётся только кэш и запасной вариант без сети. При первом открытии каждое устройство только добавляет свои стёртые id в общий список, ничего из репозитория не затирает. «Скрыть/Показать стёртые», «Вернуть все» сохраняются;
- кнопка «📍 Где я» включает метку «Вы здесь» (синяя точка с пульсирующим кольцом) через `navigator.geolocation.watchPosition`; по умолчанию выключена, чтобы не запрашивать разрешение сразу; нужны HTTPS и согласие в браузере. На телефоне при таймауте точного GPS поиск не сбрасывается, а продолжается в менее точном режиме; кнопка показывает «📍 Ищу…», ошибки остаются на карте.
- в карточке места — «Балл» (среднее, как в слайдере) и «Время работы» (`hours` в `data/places.js`; `hoursKind`: `hours` — найдено расписание, `open` — открытая территория, `na` — город/посёлок, `null` — нет надёжных данных, в карточке «нет данных»). Источники по каждому месту — `data/hours-sources.json` (в интерфейсе не показываются). Часы со словом «ориентировочно» неофициальные;
- скачивание KML (для Maps.me), GPX и CSV только с оставшимися местами (в CSV есть колонка `hours`);
- без сборки: `index.html`, `style.css`, `app.js`, `data/places.js` (данные), `data/photos.js` (квадратные миниатюры 320 px).

Как включить Pages: Settings → Pages → Build and deployment → Source «Deploy from a branch» → Branch `main`, папка `/ (root)` → Save.

Карта: © участники [OpenStreetMap](https://www.openstreetmap.org/copyright). Плитки openstreetmap.org подходят для личного использования с небольшой нагрузкой ([Tile Usage Policy](https://operations.osmfoundation.org/policies/tiles/)).

## Фото и лицензии

Фото — миниатюры с Wikipedia и Wikimedia Commons (обрезаны до квадрата и уменьшены); у 15 мест надёжного фото не нашлось, там значок категории. Автор и лицензия указаны ниже и в карточке места.

| Место | Файл | Автор | Лицензия | Страница |
|---|---|---|---|---|
| Île de Gorée (остров Горе) | Ile-de-goree.jpg | Gregor Rom | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AIle-de-goree.jpg) |
| Maison des Esclaves (Дом рабов) | La_maison_des_esclaves.jpg | Charlottedkr | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3ALa_maison_des_esclaves.jpg) |
| Fort d’Estrées (исторический музей Сенегала) | GoréeMuséeHistorique2.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AGor%C3%A9eMus%C3%A9eHistorique2.JPG) |
| Musée des Civilisations noires | Musée_des_civilisations_noires_2022.jpg | PMO Barbados | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AMus%C3%A9e_des_civilisations_noires_2022.jpg) |
| Musée Théodore Monod (IFAN) | DakarMusée.jpg | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3ADakarMus%C3%A9e.jpg) |
| Monument de la Renaissance africaine | Monument_de_la_Renaissance_africaine_(cropped).JPG | Peal1903 | CC-BY-3.0 | [файл](https://en.wikipedia.org/wiki/File:Monument_de_la_Renaissance_africaine_%28cropped%29.JPG) |
| Phare des Mamelles (маяк Мамель) | PhareMamelles4.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3APhareMamelles4.JPG) |
| Mosquée de la Divinité | Fin_de_la_prière_de_salatul_fayfaat.jpg | Laminegueye36 | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AFin_de_la_pri%C3%A8re_de_salatul_fayfaat.jpg) |
| Grande mosquée de Dakar | Grand_Mosque_of_Dakar_DSC07363-2.jpg | Christian Pirkl | CC-BY-SA-4.0 | [файл](https://en.wikipedia.org/wiki/File:Grand_Mosque_of_Dakar_DSC07363-2.jpg) |
| Place de l’Indépendance | Dakar-Indépendance.jpg | mostroneddo | CC BY 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3ADakar-Ind%C3%A9pendance.jpg) |
| Cathédrale du Souvenir africain | Dakar-cathedrale.JPG | No machine-readable author provided. Vincent Ricci assumed (based on copyright claims). | CC BY-SA 3.0 | [файл](https://commons.wikimedia.org/wiki/File%3ADakar-cathedrale.JPG) |
| Marché Kermel | SN-dakar-marche-kermel-7.jpg | Balou46 | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3ASN-dakar-marche-kermel-7.jpg) |
| Marché Sandaga | SN-dakar-sandaga-1.jpg | Balou46 | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3ASN-dakar-sandaga-1.jpg) |
| Village artisanal de Soumbédioune | Entrée_village_artisanal_de_Soumbédioune_04.jpg | Ourytima | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AEntr%C3%A9e_village_artisanal_de_Soumb%C3%A9dioune_04.jpg) |
| Pointe des Almadies | Most_west_-_plus_à_l'ouest_(5235909526).jpg | Jeff Attaway | CC BY 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3AMost_west_-_plus_%C3%A0_l%27ouest_%285235909526%29.jpg) |
| Plage de Ngor | Ngor Bay (5662409796).jpg | Jeff Attaway from Abuja, Nigeria | CC BY 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3ANgor_Bay_%285662409796%29.jpg) |
| Île de Ngor | Ngor_Island.jpg | Jeff Attaway from Abuja, Nigeria | CC BY 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3ANgor_Island.jpg) |
| Yoff (Йофф) | Yoff,_Senegal_019.jpg | Arensond | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AYoff%2C_Senegal_019.jpg) |
| Parc national des îles de la Madeleine | Iles_de_la_Madeleine-Dakar.jpg | Dorothy Voorhees | CC BY-SA 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3AIles_de_la_Madeleine-Dakar.jpg) |
| Parc de Hann | HannParc10.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AHannParc10.JPG) |
| Anse Bernard | Plage de Anse Bernard à Dakar.jpg | Ngomcheikh717 | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3APlage_de_Anse_Bernard_%C3%A0_Dakar.jpg) |
| Place du Souvenir africain | Place du Souvenir africain (Dakar) 04.jpg | anthere | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3APlace_du_Souvenir_africain_%28Dakar%29_04.jpg) |
| Village des Arts de Dakar | VillageArtsDakar2.jpg | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AVillageArtsDakar2.jpg) |
| Chez Loutcha | Chez loutcha 3 yassa mouton.JPG | Ángeles Jurado Quintana | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AChez_loutcha_3_yassa_mouton.JPG) |
| Rufisque (Старый Рюфиск) | RufisqueQuincaillerie.JPG | Myriam Louviot (MyriamLouviot) | CC BY 2.5 | [файл](https://commons.wikimedia.org/wiki/File%3ARufisqueQuincaillerie.JPG) |
| Lac Retba (Розовое озеро) | RetbaLakeShore.jpg | Jjm2311 | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3ARetbaLakeShore.jpg) |
| Village des Tortues (Noflaye) | Nurserie Village des Tortues de Noflaye 02.jpg | ForestGump1 | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3ANurserie_Village_des_Tortues_de_Noflaye_02.jpg) |
| Désert de Lompoul | Dunes_in_the_Lompoul_desert,_Senegal.jpg | Moongateclimber | CC BY-SA 3.0 | [файл](https://commons.wikimedia.org/wiki/File%3ADunes_in_the_Lompoul_desert%2C_Senegal.jpg) |
| Kayar | Kayar_-_Strand_mit_Fischerbooten.jpg | Fred bb | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AKayar_-_Strand_mit_Fischerbooten.jpg) |
| Toubab Dialaw | Toubab_Dialaw_294A2254_Senegal.jpg | Christian Pirkl | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AToubab_Dialaw_294A2254_Senegal.jpg) |
| Saly Portudal | Plage-Saly.jpg | Abrahami | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3APlage-Saly.jpg) |
| Somone (курорт) | La Lagune de la Somone 01.jpg | Andersonphotography | CC BY 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3ALa_Lagune_de_la_Somone_01.jpg) |
| Lagune et réserve de la Somone | Vue de mangrove sur la Lagune de Somone (Sénégal).jpg | Mamadoudia18 | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AVue_de_mangrove_sur_la_Lagune_de_Somone_%28S%C3%A9n%C3%A9gal%29.jpg) |
| Réserve de Bandia | BaobabElephantBandia.JPG | Myriam Louviot (MyriamLouviot) | CC BY 3.0 | [файл](https://commons.wikimedia.org/wiki/File%3ABaobabElephantBandia.JPG) |
| Popenguine-Ndayane | Cliff-popenguine-01.jpg | kumar303 or Kumar McMillan from Chicago, IL | CC BY-SA 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3ACliff-popenguine-01.jpg) |
| Réserve naturelle de Popenguine | Reserve-popenguine-01.jpg | kumar303 or Kumar McMillan from Chicago, IL | CC BY-SA 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3AReserve-popenguine-01.jpg) |
| Basilique Notre-Dame de la Délivrance | PopenguineChurch.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3APopenguineChurch.JPG) |
| Joal-Fadiouth | AneFadiouth.jpg | seriocomico | CC BY-SA 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3AAneFadiouth.jpg) |
| Mbour | Streetsmbour.jpg | KVDP at English Wikipedia | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AStreetsmbour.jpg) |
| Nianing | EGLISE_DE_NIANING.jpg | Edlobag | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AEGLISE_DE_NIANING.jpg) |
| Guéréo | Plage de Guereo.jpg | Tbo47 | CC0 | [файл](https://commons.wikimedia.org/wiki/File%3APlage_de_Guereo.jpg) |
| Delta du Saloum | Saloum.gif | USGS | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3ASaloum.gif) |
| Mar Lodj | MarLodjCampement.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AMarLodjCampement.JPG) |
| Toubacouta | In_the_boat_by_Serdiuk.jpg | Kateryna Serdiuk | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AIn_the_boat_by_Serdiuk.jpg) |
| Pointe de Sangomar | Pointe de Sangomar.jpg | Ghost Rider 2023 | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3APointe_de_Sangomar.jpg) |
| Réserve de Fathala | Senegal012013ReserveDeFathala017_(11885300294).jpg | tjabeljan | CC BY 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3ASenegal012013ReserveDeFathala017_%2811885300294%29.jpg) |
| Niodior | Pirogues_amarrées_au_large_de_l'île_de_Niodior.jpg | Kalidou Cissokho | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3APirogues_amarr%C3%A9es_au_large_de_l%27%C3%AEle_de_Niodior.jpg) |
| Simal | Simal.jpg | Benoît Vicart | CC0 | [файл](https://commons.wikimedia.org/wiki/File%3ASimal.jpg) |
| Cercles mégalithiques de Sine Ngayène | Stone_circles_Sine_Ngayène_TP07.jpg | Tobias 67 | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AStone_circles_Sine_Ngay%C3%A8ne_TP07.jpg) |
| Kaolack | Main_street_in_Kaolack_(Senegal).jpg | Komalick | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AMain_street_in_Kaolack_%28Senegal%29.jpg) |
| Foundiougne | Bac_de_Foundiougne_05.jpg | GastelEtzwane | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3ABac_de_Foundiougne_05.jpg) |
| Fatick | Salinas Fatick y rio Sine.jpg | Clemens Schmillen | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3ASalinas_Fatick_y_rio_Sine.jpg) |
| Île de Saint-Louis | Island_of_Saint-Louis-113799.jpg | Jim Williams | CC BY-SA 3.0 igo | [файл](https://commons.wikimedia.org/wiki/File%3AIsland_of_Saint-Louis-113799.jpg) |
| Pont Faidherbe | Saintlouis_pont_Faidherbe.jpg | Manu25 | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3ASaintlouis_pont_Faidherbe.jpg) |
| Guet Ndar | Pirogues Guet ndar.jpg | Ibfal | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3APirogues_Guet_ndar.jpg) |
| Parc national de la Langue de Barbarie | Senegal_2006.jpg | ho visto nina volare | CC BY-SA 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3ASenegal_2006.jpg) |
| Parc national des oiseaux du Djoudj | CormoransDjoudj.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3ACormoransDjoudj.JPG) |
| Réserve de Gueumbeul | OryxGuembeul.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AOryxGuembeul.JPG) |
| Fort de Podor | Fort_de_podor.jpg | Manu25 | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AFort_de_podor.jpg) |
| Lac de Guiers | Lac_de_Guiers_2017_01.jpg | chelsealwood | CC BY-SA 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3ALac_de_Guiers_2017_01.jpg) |
| Gandiol | Les Oiseaux de Gandiol 05.jpg | Noreyni photographe | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3ALes_Oiseaux_de_Gandiol_05.jpg) |
| Louga | LougaHospital.jpg | dimworld | CC BY 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3ALougaHospital.jpg) |
| Richard-Toll | Sucrerie_richard_toll1.jpg | Manu25 | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3ASucrerie_richard_toll1.jpg) |
| Ziguinchor | Ziguinchor6.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AZiguinchor6.JPG) |
| Cap Skirring | Cap-Skirring-Beach-2007.jpg | Bjørn Christian Tørrissen | CC BY-SA 3.0 | [файл](https://commons.wikimedia.org/wiki/File%3ACap-Skirring-Beach-2007.jpg) |
| Île de Carabane | Karabane 294A4597 Casamance.jpg | Christian Pirkl | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AKarabane_294A4597_Casamance.jpg) |
| Oussouye | Oussouye1.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AOussouye1.JPG) |
| Enampore | EnamporFromager.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AEnamporFromager.JPG) |
| Pointe Saint-Georges | PointeSaintGeorges1.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3APointeSaintGeorges1.JPG) |
| Diembéring | Diembéring_DSC07208_Senegal.jpg | Christian Pirkl | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3ADiemb%C3%A9ring_DSC07208_Senegal.jpg) |
| Kafountine | KafountineMarket.jpg | Fiskhandlarn (légèrement retouché pour les contrastes) | CC BY-SA 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3AKafountineMarket.jpg) |
| Elinkine | Elinkine4.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AElinkine4.JPG) |
| Mlomp | MlompMaisonEtages1.JPG | Ji-Elle | Public domain | [файл](https://commons.wikimedia.org/wiki/File%3AMlompMaisonEtages1.JPG) |
| Kolda | Kolda-bradybd.jpg | Bradybd | CC BY 3.0 | [файл](https://commons.wikimedia.org/wiki/File%3AKolda-bradybd.jpg) |
| Sédhiou | Sedhiou_Waterfront.jpg | Catjacket | CC0 | [файл](https://commons.wikimedia.org/wiki/File%3ASedhiou_Waterfront.jpg) |
| Parc national du Niokolo-Koba | Vue sur le fleuve Gambie au parc national du Niokolo-Koba.jpg | Bossphotographe | CC0 | [файл](https://commons.wikimedia.org/wiki/File%3AVue_sur_le_fleuve_Gambie_au_parc_national_du_Niokolo-Koba.jpg) |
| Cascade de Dindéfélo | Dindefelo.jpg | Jonas Roux | CC BY 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3ADindefelo.jpg) |
| Kédougou | KedougouVillage.jpg | gbaku | CC BY-SA 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3AKedougouVillage.jpg) |
| Iwol | Bedik village of Iwol, Southeast Sénégal (462983188).jpg | John Atherton | CC BY-SA 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3ABedik_village_of_Iwol%2C_Southeast_S%C3%A9n%C3%A9gal_%28462983188%29.jpg) |
| Salémata | Bassari-Berge Salemata.JPG | Saemmi | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3ABassari-Berge_Salemata.JPG) |
| Bandafassi | IbelBandafassi2.jpg | John  Atherton | CC BY-SA 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3AIbelBandafassi2.jpg) |
| Tambacounda | Niels_Broekzitter,_2009.jpg | Niels Broekzitter https://www.flickr.com/photos/nbroekzitter86/3687404950 | CC BY 2.0 | [файл](https://commons.wikimedia.org/wiki/File%3ANiels_Broekzitter%2C_2009.jpg) |
| Fort Faidherbe de Bakel | Fort_Faidherbe_in_Bakel.jpg | Catjacket | CC0 | [файл](https://commons.wikimedia.org/wiki/File%3AFort_Faidherbe_in_Bakel.jpg) |
| Grande mosquée de Touba | Touba_(senegal)_2006.JPG | zivax | CC BY-SA 3.0 | [файл](https://commons.wikimedia.org/wiki/File%3ATouba_%28senegal%29_2006.JPG) |
| Tivaouane | Mosquée_Serigne_Babacar_Sy_2.jpg | Adaniasse | CC BY-SA 4.0 | [файл](https://commons.wikimedia.org/wiki/File%3AMosqu%C3%A9e_Serigne_Babacar_Sy_2.jpg) |

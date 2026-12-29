"""Två veckors utkast. Inga priser, inga rabatter, inga medicinska påståenden. Allt är UTKAST tills Tomas har godkänt."""
AAD='https://www.aad.org/public/everyday-care/hair-scalp-care/hair/'
FAKTA={
 'F01':('Massera in schampot i hårbotten, inte i hela hårets längd.',AAD+'healthy-hair-tips','hårvårdsråd'),
 'F02':('Låt löddret rinna genom längderna när du sköljer, gnugga inte in det.',AAD+'habits-that-damage-hair','hårvårdsråd'),
 'F03':('Använd balsam efter varje schamponering.',AAD+'habits-that-damage-hair','hårvårdsråd'),
 'F04':('Fint eller rakt hår: balsam i topparna. Torrt eller lockigt hår: balsam i hela längden.',AAD+'healthy-hair-tips','hårvårdsråd'),
 'F05':('Linda in håret i en handduk eller t-shirt. Att gnugga håret torrt kan slita på det.',AAD+'healthy-hair-tips','hårvårdsråd'),
 'F06':('Hur ofta du tvättar beror på hur fort håret blir smutsigt eller fett.',AAD+'healthy-hair-tips','hårvårdsråd'),
 'F07':('Plattång används på torrt hår, på låg eller medelhög värme och högst varannan dag.','https://www.aad.org/styling-without-damage','hårvårdsråd'),
 'F08':('Använd en produkt som skyddar håret mot värme.',AAD+'healthy-hair-tips','hårvårdsråd'),
 'F09':('Håret behöver inte 100 borsttag om dagen. Det är en myt, och mycket borstande kan ge kluvna toppar.',AAD+'habits-that-damage-hair','hårvårdsråd'),
 'F10':('Rakt hår: låt det torka lite innan du reder ut det med en gles kam.',AAD+'habits-that-damage-hair','hårvårdsråd'),
 'F11':('Texturerat eller tätt lockigt hår: kamma när det är fuktigt, med en gles kam.',AAD+'habits-that-damage-hair','hårvårdsråd'),
 'F12':('Börja kamma i topparna och arbeta dig uppåt.',AAD+'healthy-hair-tips','hårvårdsråd'),
 'F13':('Hårt uppsatt hår kan slita. Sätt upp det lösare och använd snoddar gjorda för hår.',AAD+'habits-that-damage-hair','hårvårdsråd'),
 'F14':('Torrschampo: ta lite, bara där håret känns fett.',AAD+'dry-shampoo-best-results','hårvårdsråd'),
 'F15':('Låt torrschampot verka så länge som förpackningen anger och borsta sedan ut det.',AAD+'dry-shampoo-best-results','hårvårdsråd'),
 'F16':('Tvätta med vanligt schampo och vatten efter en eller två omgångar torrschampo.',AAD+'dry-shampoo-best-results','hårvårdsråd'),
 'F17':('Lila schampo motverkar gula toner. Använd det när du ser gult i håret, inte varje dag.','https://www.wella.com/professional/en-US/blog/hair-color/purple-shampoo-guide','produktpåstående'),
 'F18':('Vill du ha en kall blond ton kan du använda lila schampo en gång i veckan.','https://www.wella.com/professional/en-US/blog/hair-color/purple-shampoo-guide','produktpåstående'),
 'F19':('Masquintense: i schamponerat, handdukstorrt hår, i längder och toppar. Massera, låt verka 3–5 minuter, skölj.','https://www.kerastase.co.uk/masqueintense-hair-mask/KER_00252.html','produktpåstående'),
 'F20':('Masquintense är för fint till medeltjockt, torrt hår.','https://www.kerastase.co.uk/masqueintense-hair-mask/KER_00252.html','produktpåstående'),
 'F21':('ghd bodyguard: värmeskyddande spray, reseformat 50 ml.','förpackningen (produktbild i webbshopen)','produktpåstående'),
 'F22':('Balmain Paris Thermal Protection Spray, 200 ml.','förpackningen (produktbild i webbshopen)','produktpåstående'),
 'F23':('Living Proof Curl Moisturizing Shine Oil: för vågor, lockar och coils, silikonfri, 50 ml.','förpackningen (produktbild i webbshopen)','produktpåstående'),
 'F24':('Wella SP Silver Blond Shampoo: för kalla blonda toner.','förpackningen (produktbild i webbshopen)','produktpåstående'),
}
KA='Källa: American Academy of Dermatology.'
o=lambda r,t='',ton='rosa',**k:dict(typ='omslag',rubrik=r,text=t,ton=ton,**k)
st=lambda nr,r,t,ton='vit',**k:dict(typ='steg',nr=str(nr),rubrik=r,text=t,ton=ton,**k)
sl=lambda r,t,ton='svart',**k:dict(typ='slut',rubrik=r,text=t,ton=ton,**k)
pr=lambda r,t,ids,namn,ton='rosa',**k:dict(typ='produkt',rubrik=r,text=t,produkter=ids,namn=namn,ton=ton,**k)
my=lambda r,t,ton='svart',**k:dict(typ='myt',rubrik=r,text=t,ton=ton,**k)
POSTER=[
 dict(id='p1-tvatta-ratt',datum='2027-01-05 18:30',motor='Growth',koncept='Så gör du',format='inlagg',fakta=['F01','F02','F03','F04','F05'],bilder=[
  o('Så tvättar|du håret|*på riktigt*','Fyra små ändringar till nästa dusch.'),
  st(1,'Schampo i|*hårbotten*','Massera in det i hårbotten. Längderna behöver du inte gnugga.'),
  st(2,'Låt löddret|*rinna ner*','När du sköljer följer löddret med genom längderna. Det räcker.','rosa'),
  st(3,'Balsam|*varje gång*','Fint eller rakt hår: i topparna. Torrt eller lockigt: i hela längden.'),
  st(4,'Linda,|*gnugga inte*','Låt handduken eller en t-shirt suga upp vattnet.','rosa'),
  sl('Spara till|*nästa tvätt*','Skicka till någon som gnuggar håret torrt.')],
  text='De flesta av oss lärde oss tvätta håret som barn och har gjort likadant sedan dess.\n\nTesta det här nästa gång: schampo i hårbotten, balsam i längderna och ingen gnuggning med handduken.\n\nVilket av stegen brukar du hoppa över?\n\n'+KA,taggar='#hårvård #hårtips #hårtvätt #baresso',alt='Karusell med fyra steg för att tvätta håret: schampo i hårbotten, låt löddret rinna, balsam varje gång och linda i stället för att gnugga.'),
 dict(id='p2-fem-minuter',datum='2027-01-07 18:30',motor='Commerce',koncept='Rutinen',format='reel',produkt='410232',fakta=['F19','F20'],bilder=[
  o('Fem minuter|*för torrt hår*','',produkter=['410232'],langd=2.6),
  st(1,'Tvätta och|*handdukstorka*','Håret ska vara fuktigt, inte droppa.','vit',langd=2.6),
  st(2,'Längder|*och toppar*','Massera in inpackningen där håret är som torrast.','rosa',langd=2.8),
  st(3,'Vänta 3–5|*minuter*','Skölj sedan ur ordentligt.','svart',langd=2.6),
  pr('För fint till|medeltjockt hår','',['410232'],[['Kérastase','Nutritive Masquintense, 200 ml']],'rosa',langd=2.6),
  sl('Klar i|*duschen*','Länken finns i profilen.',langd=2.4)],
  text='En inpackning behöver inte ta hela kvällen. Kérastase Masquintense får verka i 3–5 minuter i handdukstorrt hår, i längder och toppar.\n\nDen är gjord för torrt hår som är fint till medeltjockt.\n\nHittas via länken i profilen.',taggar='#kerastase #hårinpackning #torrthår #hårvård #baresso',alt='Kort film som visar tre steg för inpackningen Kérastase Nutritive Masquintense.'),
 dict(id='p3-plattang',datum='2027-01-09 11:00',motor='Commerce',koncept='Så gör du',format='inlagg',produkt='405518,401330',fakta=['F07','F08','F21','F22'],bilder=[
  o('Plattång?|*Gör så här*','',ton='cerise',produkter=['405518','401330']),
  st(1,'Torrt hår|*först*','Använd aldrig plattång i blött hår.'),
  st(2,'Låg eller|*medelvärme*','För hög värme kan skada alla hårtyper.','rosa'),
  pr('Skydda|*innan*','Spraya värmeskydd innan du stylar.',['405518','401330'],[['ghd','Bodyguard, 50 ml'],['Balmain Paris','Thermal Protection Spray, 200 ml']],'vit'),
  st(3,'Högst|*varannan dag*','Ge håret en paus mellan gångerna.','rosa'),
  sl('Spara|*till plattången*','Produkterna finns via länken i profilen.')],
  text='Plattång i blött hår, på högsta värme, varje dag? Då är det läge att ändra något.\n\nTorka håret helt, skydda det och håll dig till låg eller medelhög värme.\n\nVilken temperatur står din på just nu?\n\n'+KA,taggar='#plattång #värmeskydd #ghd #hårtips #baresso',alt='Karusell om att använda plattång: torrt hår, låg eller medelhög värme, värmeskydd och högst varannan dag. Två värmeskydd visas.'),
 dict(id='p4-hundra-borsttag',datum='2027-01-10 18:30',motor='Growth',koncept='Myt eller fakta',format='reel',fakta=['F09','F12'],bilder=[
  my('100 borsttag|om dagen?','','rosa',langd=2.4),
  my('Det är|en myt','','svart',stryk=False,langd=2.0),
  st('','Borsta bara|*för att styla*','Mycket borstande kan ge kluvna toppar.','vit',langd=3.0),
  st('','Börja i|*topparna*','Arbeta dig uppåt, lite i taget.','rosa',langd=2.8),
  sl('Vem trodde|*på den här?*','Tagga personen.',langd=2.6)],
  text='Hundra borsttag om dagen låter som ett råd från förr, och det är precis vad det är.\n\nHåret behöver det inte. Borsta för att reda ut och styla, börja i topparna och arbeta dig uppåt.\n\nVilket hårråd fick du höra som barn?\n\n'+KA,taggar='#hårmyter #hårtips #hårvård #baresso',alt='Kort film som avfärdar myten om hundra borsttag om dagen och visar att man ska börja i topparna.'),
 dict(id='p5-torrschampo',datum='2027-01-12 18:30',motor='Commerce',koncept='Så gör du',format='inlagg',produkt='395424,416765',fakta=['F14','F15','F16'],bilder=[
  o('Torrschampo,|*rätt gjort*','',produkter=['395424','416765']),
  st(1,'Ta lite,|*där det är fett*','Du kan alltid ta mer. För mycket gör håret torrt och strävt.'),
  st(2,'Vänta.|*Borsta sen*','Låt det verka så länge som det står på flaskan. Borsta sedan ut det.','rosa'),
  st(3,'Efter två:|*tvätta*','Torrschampo ersätter inte vatten och schampo.'),
  pr('Två|*att välja på*','',['395424','416765'],[['Living Proof','Perfect hair Day, 198 ml'],['Amika','Perk Up, 189 ml']],'rosa'),
  sl('Spara till|*dag två*','Länken finns i profilen.')],
  text='Det är lätt att spraya och springa, men torrschampot behöver en stund på sig.\n\nTa lite där håret känns fett, låt det verka och borsta ut. Efter en eller två omgångar är det dags för vatten och vanligt schampo.\n\nHur många dagar går det mellan dina tvättar?\n\n'+KA,taggar='#torrschampo #livingproof #amika #hårtips #baresso',alt='Karusell om hur man använder torrschampo i tre steg, med två torrschampon från Living Proof och Amika.'),
 dict(id='p6-gula-toner',datum='2027-01-14 18:30',motor='Commerce',koncept='Produkten förklarad',format='reel',produkt='382938',fakta=['F17','F18','F24'],bilder=[
  o('Blont hår|*som drar åt gult?*','',ton='vit',langd=2.8),
  st('','Lila tar|*ut gult*','Färgerna ligger mitt emot varandra i färgcirkeln.','svart',langd=3.0),
  st('','Bara när|*det behövs*','Kall blond? En gång i veckan kan räcka.','rosa',langd=2.8),
  pr('För kalla|*blonda toner*','',['382938'],[['Wella SP','Silver Blond Shampoo, 250 ml']],'vit',langd=2.8),
  sl('Spara till|*nästa tvätt*','Länken finns i profilen.',langd=2.4)],
  text='Silverschampo är lila av en anledning: lila tar ut gult.\n\nAnvänd det när du ser att tonen börjar dra åt gult, inte vid varje tvätt. Vill du hålla en kall blond ton kan en gång i veckan vara lagom.\n\nHur ofta använder du ditt?\n\nKälla: Wella Professionals.',taggar='#silverschampo #blonthår #wella #hårvård #baresso',alt='Kort film om hur silverschampo motverkar gula toner, med Wella SP Silver Blond Shampoo.'),
 dict(id='p7-fem-vanor',datum='2027-01-16 11:00',motor='Growth',koncept='Listan',format='inlagg',fakta=['F01','F03','F05','F07','F13'],bilder=[
  o('5 vanor|som sliter|*på håret*','Hur många gör du?',ton='svart'),
  st(1,'Schampo i|*längderna*','Det räcker att massera hårbotten.','vit'),
  st(2,'Hoppa över|*balsamet*','Använd det efter varje schampo.','rosa'),
  st(3,'Gnugga|*med handduk*','Linda in håret i stället.','vit'),
  st(4,'Plattång|*varje dag*','Håll dig till högst varannan dag.','rosa'),
  st(5,'Hård tofs|*hela dagen*','Sätt upp håret lösare och använd en snodd gjord för hår.','vit'),
  sl('Hur många|*fick du?*','Skriv siffran i kommentarerna.')],
  text='Ärligt nu: hur många av de fem gör du?\n\nDe flesta känner igen sig i minst en.\n\nSkriv din siffra så jämför vi.\n\n'+KA,taggar='#hårvård #hårtips #slitethår #baresso',alt='Karusell med fem vanor som sliter på håret och vad man kan göra i stället.'),
 dict(id='p8-kamma-vatt',datum='2027-01-17 18:30',motor='Growth',koncept='Myt eller fakta',format='reel',fakta=['F10','F11','F12'],bilder=[
  o('Kamma|*vått hår?*','',langd=2.4),
  st('','Det beror|*på håret*','','svart',langd=2.0),
  st('','Rakt hår','Låt det torka lite först. Använd en gles kam.','vit',langd=3.0),
  st('','Lockigt hår','Kamma när det är fuktigt. Också med gles kam.','rosa',langd=3.0),
  sl('Alltid från|*topparna*','Spara till nästa tvätt.',langd=2.6)],
  text='Ska man kamma håret när det är vått? Svaret beror på vilket hår du har.\n\nRakt hår: låt det torka lite först.\nLockigt hår: kamma när det är fuktigt.\n\nOch alltid från topparna och uppåt, med en gles kam.\n\nRakt eller lockigt, vad har du?\n\n'+KA,taggar='#locktighår #raktår #hårtips #baresso'.replace('#locktighår','#lockigthår').replace('#raktår','#rakthår'),alt='Kort film om när man ska kamma rakt respektive lockigt hår.'),
]
def story(id,datum,motor,fakta,f,svar,sista,produkt=''):
 return dict(id=id,datum=datum,motor=motor,koncept='Story: fråga och svar',format='story',produkt=produkt,fakta=fakta,bilder=[f,svar,sista],text='',taggar='',alt=f['rubrik'].replace('|',' ').replace('*',''))
POSTER+=[
 story('s1-hur-ofta','2027-01-06 12:00','Growth',['F06'],o('Hur ofta ska|*du tvätta?*','Tänk efter innan du går vidare.'),st('','Så ofta som|*håret behöver*','Fett eller smutsigt hår behöver tvättas oftare. Torrt eller lockigt hår mer sällan.','svart'),sl('Hitta din|*egen rytm*','Fler hårtips finns i flödet.','rosa',knapp='Baresso')),
 story('s2-inpackning','2027-01-08 12:00','Commerce',['F19','F20'],o('Hur länge ska|*den sitta i?*','',produkter=['410232'],ton='cerise'),st('','3–5|*minuter*','I handdukstorrt hår, i längder och toppar.','vit'),sl('Fler|*rutiner*','Länken finns i profilen.'),'410232'),
 story('s3-handduk','2027-01-09 18:00','Growth',['F05'],my('Gnugga håret|torrt?','','rosa',stryk=True),st('','Linda|*i stället*','En handduk eller en t-shirt suger upp vattnet. Gnuggandet kan slita på håret.','vit'),sl('Mjukare|*mot håret*','Testa efter nästa dusch.',knapp='Baresso')),
 story('s4-varmeskydd-resa','2027-01-11 12:00','Commerce',['F08','F21'],o('Får plats|*i väskan*','',ton='svart',produkter=['405518']),st('','Värmeskydd|*på resan*','Spraya innan du tar fram plattången.','rosa'),pr('Liten|*men med*','',['405518'],[['ghd','Bodyguard, 50 ml']],'vit'),'405518'),
 story('s5-torrschampo-igen','2027-01-13 12:00','Commerce',['F16'],o('Torrschampo|*igen?*','',ton='rosa',produkter=['416765']),st('','En eller två|*gånger*','Sedan är det dags för vatten och vanligt schampo.','svart'),sl('Tvättdag|*i morgon?*','Länken finns i profilen.','rosa'),'416765'),
 story('s6-silver-nar','2027-01-15 12:00','Commerce',['F17','F24'],o('När är det dags|*för silver?*','',ton='vit',produkter=['382938']),st('','När du|*ser gult*','Inte vid varje tvätt.','svart'),sl('Silver|*i duschen*','Länken finns i profilen.','rosa'),'382938'),
 story('s7-hard-tofs','2027-01-16 18:00','Growth',['F13'],my('Så hårt|det går?','','svart',stryk=True),st('','Sätt upp|*det lösare*','Hårt uppsatt hår varje dag kan slita på det.','rosa'),sl('Ge håret|*en paus*','Utsläppt i kväll?',knapp='Baresso')),
 story('s8-lockolja','2027-01-18 12:00','Commerce',['F23'],o('För vågor|*och lockar*','',ton='cerise',produkter=['404791']),st('','Silikonfri|*hårolja*','Living Proof Curl Moisturizing Shine Oil, 50 ml.','vit'),sl('Lockigt|*hår?*','Länken finns i profilen.'),'404791'),
]

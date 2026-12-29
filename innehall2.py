"""Utkast version 2. Ett tydligt budskap per inlägg, foton och film, röst i alla Reels. Fakta: se FAKTA i innehall.py."""
KA = 'Källa: American Academy of Dermatology.'
GHD = ['405518', 'ghd', 'Bodyguard, 50 ml']
BAL = ['401330', 'Balmain Paris', 'Thermal Protection Spray, 200 ml']
LPT = ['395424', 'Living Proof', 'Perfect hair Day, 198 ml']
AMI = ['416765', 'Amika', 'Perk Up, 189 ml']
WEL = ['382938', 'Wella SP', 'Silver Blond Shampoo, 250 ml']
KER = ['410232', 'Kérastase', 'Nutritive Masquintense, 200 ml']
LPO = ['404791', 'Living Proof', 'Curl Moisturizing Shine Oil, 50 ml']
POSTER = [
 dict(id='v2-plattang', datum='2027-01-05 18:30', amne='Tre misstag med plattången', budskap='Skydda håret innan du plattar det.', format='reel', fakta=['F07', 'F08'], produkter=['405518', '401330'], scener=[
  dict(klipp=[27573266, 0], rubrik='Tre misstag|med *plattången*', tal='Plattar du håret? Då är det här tre misstag att sluta med.'),
  dict(klipp=[6664280, 0], tal='Ett: du plattar när håret är fuktigt. Vänta tills det är helt torrt.'),
  dict(klipp=[27523010, 0], tal='Två: du kör på högsta värmen. Börja på låg eller medel.'),
  dict(klipp=[4218338, 0], tal='Tre: du hoppar över värmeskyddet. Spraya innan, varje gång.'),
  dict(klipp=[6144277, 0], produkter=[GHD, BAL], tal='Värmeskydd från ghd och Balmain hittar du på baressoshop.se.')],
  text='Vilket av de tre gör du?\n\n1. Plattar fuktigt hår\n2. Kör på högsta värmen\n3. Hoppar över värmeskyddet\n\nTorrt hår, låg eller medelhög värme och skydd innan. Det är hela grejen.\n\nI filmen: ghd Bodyguard och Balmain Thermal Protection Spray.\n\n' + KA, taggar='#plattång #värmeskydd #ghd #balmainhair #hårtips', alt='Film med röst om tre misstag med plattång: fuktigt hår, för hög värme och inget värmeskydd.'),
 dict(id='v2-ditt-har', datum='2027-01-09 11:00', amne='Vilket hår har du?', budskap='Hitta produkten som passar ditt hår.', format='inlagg', fakta=['F20', 'F23', 'F24', 'F08'], produkter=['410232', '404791', '382938', '405518'], bilder=[
  dict(typ='rutnat', ton='vit', stil='mjuk', rubrik='Vilket hår har du?', klipp=[[6663659, 1], [7049300, 1], [4723571, 1], [7440200, 1]], etiketter=['Torrt', 'Lockigt', 'Blont', 'Plattat']),
  dict(typ='halv', fokus='50% 32%', rubrik='Torrt? Ta en inpackning.', klipp=[[6663659, 1]], produkter=[KER]),
  dict(typ='kort', stil='mjuk', rubrik='Lockigt?|Ge det glans.', klipp=[[6706805, 1]], produkter=[LPO]),
  dict(typ='halv', fokus='50% 14%', rubrik='Blont? Håll tonen kall.', klipp=[[4723571, 1]], produkter=[WEL]),
  dict(typ='kort', stil='mjuk', rubrik='Plattar du?|Skydda först.', klipp=[[27573266, 1]], produkter=[GHD])],
  text='Torrt, lockigt, blont eller plattat? Svep till ditt hår, så ser du vad vi hade valt.\n\nHar du mer än ett? Skriv vilka, så hjälper vi dig att välja.', taggar='#hårvård #hårtyp #lockigthår #blonthår #torrthår', alt='Karusell med fyra hårtyper och en produkt till varje: torrt, lockigt, blont och plattat hår.'),
 dict(id='v2-torrschampo', datum='2027-01-19 18:30', amne='Du borstar för tidigt', budskap='Torrschampo behöver tid innan du borstar.', format='reel', fakta=['F14', 'F15', 'F16'], produkter=['416765', '395424'], look='ren', scener=[
  dict(klipp=[9474122, 0], stil='mjuk', rubrik='Du borstar *för tidigt*', tal='Sprayar du torrschampo och borstar direkt? Då hinner det inte göra jobbet.'),
  dict(klipp=[7390209, 0], tal='Ta lite, och bara där håret känns fett.'),
  dict(klipp=[8102244, 0], tal='Vänta sedan så länge som det står på flaskan.'),
  dict(klipp=[12322786, 0], tal='Först då borstar du ut det.'),
  dict(klipp=[7626945, 0], produkter=[AMI, LPT], tal='Våra två tips: Perk Up från Amika och Perfect hair Day från Living Proof.')],
  text='Spraya, vänta, borsta. Mittensteget är lätt att hoppa över, men det är då torrschampot jobbar.\n\nTa lite där håret känns fett, låt det verka så länge som det står på flaskan och borsta sedan ut det. Efter en eller två gånger är det dags för vanligt schampo igen.\n\nI filmen: Amika Perk Up och Living Proof Perfect hair Day.\n\n' + KA, taggar='#torrschampo #amika #livingproof #hårtips', alt='Film med röst om att låta torrschampo verka innan man borstar ut det.'),
 dict(id='v2-fem-minuter', datum='2027-01-12 18:30', amne='Inpackningen tar fem minuter', budskap='Du hinner med en inpackning i duschen.', format='inlagg', fakta=['F19', 'F20'], produkter=['410232'], bilder=[
  dict(typ='foto', rubrik='Du hinner|med en *inpackning*', text='Den här tar 3–5 minuter.', klipp=[[35576407, 2]]),
  dict(typ='delad', ton='sand', rubrik='Krama ur vattnet', text='Håret ska vara fuktigt, inte droppa.', klipp=[[6664280, 1]]),
  dict(typ='ram', ton='svart', rubrik='Längder och toppar', text='Massera in den där håret är torrast.', klipp=[[6663332, 1]]),
  dict(typ='vitt', rubrik='3–5 minuter, sedan *skölj*', text='För torrt hår som är fint till medeltjockt.', produkter=[KER])],
  text='Ingen timme med plastmössa. Kérastase Masquintense verkar i 3–5 minuter medan du gör klart det andra i duschen.\n\nFör dig som har torrt hår som är fint till medeltjockt.\n\nSpara till nästa tvätt.', taggar='#kerastase #hårinpackning #torrthår #hårvård', alt='Karusell som visar hur man använder inpackningen Kérastase Nutritive Masquintense på 3 till 5 minuter.'),
 dict(id='v2-gult', datum='2027-01-14 18:30', amne='Blont som drar åt gult', budskap='Silverschampo är för dagarna då du ser gult.', format='reel', fakta=['F17', 'F18', 'F24'], produkter=['382938'], look='ljus', scener=[
  dict(klipp=[36512423, 0], rubrik='Blont som|drar åt *gult?*', tal='Har ditt blonda hår börjat dra åt gult?'),
  dict(klipp=[7440190, 0], tal='Lila tar ut gult. Därför är silverschampo lila.'),
  dict(klipp=[8331895, 0], tal='Men använd det inte vid varje tvätt. Ta fram det när du ser gult.'),
  dict(klipp=[36707549, 0], tal='Vill du hålla en kall ton? Då kan en gång i veckan räcka.'),
  dict(klipp=[7450681, 0], produkter=[WEL], tal='Silver Blond från Wella SP finns på baressoshop.se.')],
  text='Silverschampo är inte ett vardagsschampo. Det är för dagarna då du ser gult.\n\nVill du hålla en kall blond ton kan en gång i veckan räcka.\n\nHur ofta använder du ditt?\n\nI filmen: Wella SP Silver Blond Shampoo.\nKälla: Wella Professionals.', taggar='#silverschampo #blonthår #wella #hårvård', alt='Film med röst om när man ska använda silverschampo i blont hår.'),
 dict(id='v2-sluta', datum='2027-01-16 11:00', amne='Tre vanor att sluta med', budskap='Mindre slit kostar ingenting.', format='inlagg', fakta=['F07', 'F09', 'F13'], produkter=[], bilder=[
  dict(typ='siffra', siffra='3', ton='sand', rubrik='vanor som *sliter*', text='Svep och se om du känner igen dig.', klipp=[[8331944, 1]]),
  dict(typ='delad', ton='svart', rubrik='Plattång *varje dag*', text='Håll dig till högst varannan dag.', klipp=[[27523010, 1]]),
  dict(typ='ram', ton='vit', rubrik='100 borsttag', text='En myt. Borsta bara så mycket som du behöver för att styla.', klipp=[[7440083, 1]]),
  dict(typ='delad', ton='rosa', rubrik='Stram tofs', text='Sätt upp det lösare och välj en snodd som är gjord för hår.', klipp=[[8331895, 1]]),
  dict(typ='foto', stil='mjuk', rubrik='Vilken slutar du med?', text='Skriv 1, 2 eller 3.', klipp=[[6706805, 1]])],
  text='Bästa hårvården i januari är gratis: sluta med det som sliter.\n\n1. Plattång varje dag\n2. Hundra borsttag\n3. Stram tofs\n\nVilken blir svårast för dig?\n\n' + KA, taggar='#hårvård #hårtips #slitethår', alt='Karusell om tre vanor som sliter på håret: plattång varje dag, hundra borsttag och stram tofs.'),
 dict(id='v3-s-skydd', datum='2027-01-06 12:00', amne='Skydda först, platta sen', budskap='Skydda först, platta sedan.', format='story', fakta=['F08', 'F21', 'F22'], produkter=['401330', '405518'], bilder=[
  dict(typ='block', ton='rosa', rubrik='Skydda först.|*Platta sen.*', produkter=[BAL, GHD])], text='', taggar='', alt='Story om att använda värmeskydd före plattång, med spray från Balmain och ghd.'),
 dict(id='v3-s-lockar', datum='2027-01-11 12:00', amne='Olja för lockar', budskap='En hårolja gjord för lockar.', format='story', fakta=['F23'], produkter=['404791'], bilder=[
  dict(typ='block', ton='cerise', rubrik='Lockigt?|*Då är den din.*', produkter=[LPO])], text='', taggar='', alt='Story om Living Proof Curl Moisturizing Shine Oil för vågor och lockar.'),
 dict(id='v3-s-inpackning', datum='2027-01-20 12:00', amne='Dags för inpackning', budskap='Den tar bara 3 till 5 minuter.', format='story', fakta=['F19'], produkter=['410232'], bilder=[
  dict(typ='block', ton='svart', rubrik='Har du|*5 minuter?*', produkter=[KER])], text='', taggar='', alt='Story om inpackningen Kérastase Nutritive Masquintense, som verkar i 3 till 5 minuter.'),
]


def manus(p):
    return {'format': p['format'], 'look': p.get('look', 'block'), 'produktinlagg': bool(p['produkter']), **({'scener': p['scener']} if p['format'] == 'reel' else {'bilder': p['bilder']})}


if __name__ == '__main__':
    import json, os, sys, gor, studio2
    from innehall import FAKTA
    trasiga = []
    lika = studio2.variation(POSTER)
    assert not lika, 'För likt: ' + '; '.join(lika)
    os.makedirs('manus2', exist_ok=True)
    for p in POSTER:
        if sys.argv[1:] and p['id'] not in sys.argv[1:]: continue
        try:
            fel = gor.granska_text(p['text'], p['taggar'], p['alt'], p['budskap']) + [f for f in p['fakta'] if f not in FAKTA]
            assert not fel, fel
            m = manus(p)
            json.dump(m, open(f"manus2/{p['id']}.json", 'w'), ensure_ascii=False, indent=1)
            print(p['id'], studio2.rendera(m, 'ut2/' + p['id']), flush=True)
        except (Exception, SystemExit) as e:
            trasiga.append(p['id']); print('FEL', p['id'], repr(e)[:500], flush=True)
    sys.exit(1 if trasiga else 0)

// Englische Texte zu den Bildern von Bereich 4 (nur mit ?l=en). S: Titel und Fusstext je Szene, T: feste Etiketten, R: zusammengesetzte.
(function(){var LX=window.LX;if(!LX||!LX.en)return;
var MON={"JAN.":"JAN.","FEB.":"FEB.","MÄRZ":"MAR.","APR.":"APR.","MAI":"MAY","JUNI":"JUNE","JULI":"JULY","AUG.":"AUG.","SEPT.":"SEPT.","OKT.":"OCT.","NOV.":"NOV.","DEZ.":"DEC."};
LX.EN={S:{
"af-klint":["Painting for later","Rings and a spiral arise and stay pale, as if they lay under a cloth. Below, the years run. She wanted her pictures to be shown only long after her death; only then does the colour come forward. Tap to make the years run faster."],
dickinson:["Sewing booklets","Five written sheets settle on top of one another. A blue thread goes through two holes at the fold and is knotted. The booklet moves down into the row, and the next begins. This is how she ordered her poems herself, without a publisher and without readers. Tap to stitch faster."],
mehretu:["Layers","First fine lines as from a building plan. Over them a veil, over that a swarm of short ink marks, finally a few clear bands of colour. Nothing is erased; each layer stays legible beneath the next. Tap to lift the layers apart."],
akerman:["Enduring duration","A potato is peeled, all the way round, in one ribbon. Then the next. The clock below shows the time that really passes while the picture runs. Nothing is shortened and nothing is cut: watching here means sharing the duration of a task. Tapping shortens nothing."],
salomon:["A life in three colours","Each small field is a sheet, painted from only three colours: red, yellow, blue. In barely two years more than a thousand were made, faster and faster, as if little time remained. Then it stops, and the sheets remain. Tap to bring a sheet to the front."],
herrera:["The edge","Two strips of masking tape, one colour, the tape is pulled off: what remains is a wedge with a razor-sharp edge. Then the years run, and nothing changes in the picture. She painted like this for six decades, almost without an audience; the edge waited. Tap to make the years run faster."],
zarina:["Printing floor plans","A floor plan is printed, with the grain of the wood. Then the next, in another place. A golden thread sews the houses together. So many abandoned homes become a single path: home is what one takes along. Tap to print the next house."],
esposito:["Reckoning with an open future","On the left the fixed line of what has happened. From the bright dot of the present a fan of possible courses spreads out. With every step the whole fan shifts: each present has its own future, and the earlier fans stay behind, pale. Tap to give the course a turn."],
lispector:["Writing the instant","A line writes, row after row. Only the tip is sharp: the now. What stood there a moment ago is already fading while the writing goes on. The text does not hold the instant fast; it goes along with it. Tap to set a dot that stays a little longer."],
kubler:["The series","Ten vessels, one after another. Each is almost like the one before and yet a little different: an answer to the same problem. At one point the form jumps, and from there the series goes on differently. Time shows in the distance between two solutions. Tap to begin a new series."],
benjamin:["The constellation","Fragments lie scattered, each by itself. Then some join through fine lines into a constellation and light up briefly. The past does not simply lie ready. It becomes legible at a particular moment, and that moment passes. Tap to let another connection flash up."],
bergson:["Duration","Above, the time of the clock: equal beads, one after another, each by itself. Below, lived time: a band that flows and in which the before still resonates. Then the beads dissolve into the band. Whoever cuts duration up has already lost it. Tap to switch."],
dogen:["Every thing is its time","A drop, a blade of grass, a bowl, a stone. Around each thing a circle grows, at a different tempo for each: that of the drop closes quickly, that of the stone very slowly. The circles touch and do not fall into step. Time here is not a container; it is the thing itself. Tap to let a circle begin anew."],
"on-kawara":["The picture of the day","Today's date comes into being, stroke by stroke, while the day runs down below. If it is finished before midnight, it joins the other days. If it is not finished, it is discarded. The same rule, fulfilled anew each day: the picture says only that this day existed. Tapping changes nothing about the deadline."],
opalka:["Counting","One, two, three: number after number, row after row, without end. With every row the writing grows more like the ground, until it almost disappears into it. The counting goes on all the same. The rule was set once and then only carried out, for a lifetime. Tap to show large which number is being counted."],
mbiti:["Two times","On the right only a thin thread: what has not yet been lived has hardly any weight. In the middle the bright field of what is happening now. From there each event travels to the left into a fabric that grows denser and deeper. Time here does not run forwards; it fills up backwards. Tap to set an event in the middle."],
borges:["The forking","A path forks. Each branch forks again, and none drops away: on each a light goes on. In ordinary stories one path is chosen. In this garden all are taken at once, and time itself forks. Tap to plant another garden."],
sugimoto:["The long exposure","On a surface the frames of a film change. The shutter stays open, so no frame erases the one before: all are laid on top of one another. After two hours the surface is white, and its glow draws the empty auditorium. Too much time yields light. Tap to close the shutter and begin a new exposure."]
},T:{
"gemalt, kaum gezeigt":"painted, hardly shown","verschlossen":"locked away","wartet":"waiting","gezeigt":"shown",
"Plan":"Plan","Schleier":"Veil","Schwarm":"Swarm","Farbe":"Colour",
"Es dauert, so lange es dauert":"It takes as long as it takes",
"Über tausend Blätter · 1940 bis 1942":"Over a thousand sheets · 1940 to 1942",
"Klebband":"Masking tape","Band ab":"Tape off","die Kante wartet":"the edge waits","2004 · zum ersten Mal verkauft":"2004 · sold for the first time",
"Tokio":"Tokyo","Aligarh":"Aligarh","Bangkok":"Bangkok","Paris":"Paris","New York":"New York",
"Gegenwart und ihre Zukünfte":"A present and its futures","Jetzt":"Now",
"Ein neuer Anfang":"A new beginning","Jetzt lesbar":"Legible now","Bruchstücke":"Fragments",
"Gemessen und gelebt":"Measured and lived","Die Perlen gehen im Band auf":"The beads dissolve into the band","UHR":"CLOCK","DAUER":"DURATION",
"Vier Dinge, vier Zeiten":"Four things, four times",
"Die Frist bleibt":"The deadline stands","Nicht fertig · verworfen":"Not finished · discarded","Fertig vor Mitternacht":"Finished before midnight","Heute":"Today","Mitternacht":"Midnight","0 Uhr":"0:00",
"Die Zeit füllt sich nach hinten":"Time fills up backwards","TIEFE VERGANGENHEIT":"DEEP PAST","JETZT":"NOW","NOCH NICHT":"NOT YET",
"Verschluss zu · neue Belichtung":"Shutter closed · new exposure","Zwei Stunden, ein Bild":"Two hours, one picture"
},R:[
[/^Heft (\d+) von 40$/,"Booklet $1 of 40"],
[/^Schicht (\d+) von 4 · (.+)$/,function(m,a,b){return "Layer "+a+" of 4 · "+LX.ue(b)}],
[/^Kartoffel (\d+)$/,"Potato $1"],
[/^Blatt (\d+)$/,"Sheet $1"],
[/^Haus (\d+) · (.+)$/,function(m,a,b){return "House "+a+" · "+LX.ue(b)}],
[/^Lösung (\d+)$/,"Solution $1"],
[/^(\d+)\. (JAN\.|FEB\.|MÄRZ|APR\.|MAI|JUNI|JULI|AUG\.|SEPT\.|OKT\.|NOV\.|DEZ\.) (\d+)$/,function(m,d,mo,y){return MON[mo]+" "+d+", "+y}],
[/^(\d+)\.(\d+)\.(\d{4})$/,function(m,d,mo,y){return d+" "+["Jan.","Feb.","Mar.","Apr.","May","June","July","Aug.","Sept.","Oct.","Nov.","Dec."][mo-1]+" "+y}],
[/^1 Weg$/,"1 path"],
[/^(\d+) Wege, alle zugleich$/,"$1 paths, all at once"],
[/^Belichtung (\d+) h (\d+) min$/,"Exposure $1 h $2 min"]
]};LX.enFertig()})();

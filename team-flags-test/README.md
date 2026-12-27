# MBA Team Flags — isolated TEST (A4 contrast revision)

Production unchanged. Ameen, Shalis, Fameer and legacy Mubarak byte-identical from previous TEST. Nithin and Faisal white areas replaced for visible printing.

Main application palette:
```js
const mba802Palette={
 ameen:{label:'AMEEN',base:'#65C9F3',accent:'#65C9F3',ink:'#102B52',split:1},
 nithin:{label:'NITHIN',base:'#D8A728',accent:'#006B70',ink:'#142D60',split:.65},
 mubarak:{label:'MUBARAK',base:'#FFFFFF',accent:'#075BC9',ink:'#073A85',split:.59},
 faisal:{label:'FAISAL',base:'#142D60',accent:'#E07824',ink:'#FFFFFF',split:1,vertical:true},
 shalis:{label:'SHALIS',base:'#103C2D',accent:'#D4AF37',ink:'#F3D477',split:.70},
 fameer:{label:'FAMEER',base:'#7B1838',accent:'#D8DEE7',ink:'#FFFFFF',split:.70}
};
```

Guest renderer palette:
```js
const palette={ameen:['AMEEN','#65C9F3','#65C9F3','#102B52',1],nithin:['NITHIN','#D8A728','#006B70','#142D60',.65],mubarak:['MUBARAK','#FFFFFF','#075BC9','#073A85',.59],faisal:['FAISAL','#142D60','#E07824','#FFFFFF',1,true],shalis:['SHALIS','#103C2D','#D4AF37','#F3D477',.70],fameer:['FAMEER','#7B1838','#D8DEE7','#FFFFFF',.70]};
```

Exact main and isolated guest SVG and canvas color parity verified for all six flag names. TEST application Firebase config unchanged. Production deployment is separate and requires explicit approval.

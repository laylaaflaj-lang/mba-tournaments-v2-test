# MBA Team Flags — isolated TEST (A4 contrast revision)

Production unchanged. All five league flags use identical right-side stripe; Ameen sky blue with navy accent. Existing other colors unchanged. Legacy Mubarak remains unchanged. Owner requested TEST only, no Production.

Main application palette:
```js
const mba802Palette={
 ameen:{label:'AMEEN',base:'#65C9F3',accent:'#102B52',ink:'#102B52',split:1,vertical:true},
 nithin:{label:'NITHIN',base:'#6533B5',accent:'#AA8BDD',ink:'#FFFFFF',split:1,vertical:true},
 mubarak:{label:'MUBARAK',base:'#FFFFFF',accent:'#075BC9',ink:'#073A85',split:.59},
 faisal:{label:'FAISAL',base:'#22252B',accent:'#E53935',ink:'#FFFFFF',split:1,vertical:true},
 shalis:{label:'SHALIS',base:'#103C2D',accent:'#D4AF37',ink:'#F3D477',split:1,vertical:true},
 fameer:{label:'FAMEER',base:'#7B1838',accent:'#D8DEE7',ink:'#FFFFFF',split:1,vertical:true}
};
```

Guest renderer palette:
```js
const palette={ameen:['AMEEN','#65C9F3','#102B52','#102B52',1,true],nithin:['NITHIN','#6533B5','#AA8BDD','#FFFFFF',1,true],mubarak:['MUBARAK','#FFFFFF','#075BC9','#073A85',.59],faisal:['FAISAL','#22252B','#E53935','#FFFFFF',1,true],shalis:['SHALIS','#103C2D','#D4AF37','#F3D477',1,true],fameer:['FAMEER','#7B1838','#D8DEE7','#FFFFFF',1,true]};
```

Exact main and isolated guest SVG and canvas color parity verified for all six flag names. TEST application Firebase config unchanged. Production deployment is separate and requires explicit approval.

import test from 'node:test';import assert from 'node:assert/strict';import {overlaps,available,validate,dateKey,validDate,formatReservationCode,normalizeReservationCode,findReservationByCode,getTableStatus} from '../src/reservations.mjs';
const base={id:'a',name:'Cliente demo',phone:'987654321',date:'2030-05-20',time:'19:00',duration:90,table:3,guests:4,status:'confirmed'};const now=new Date('2030-05-19T12:00:00');
test('rechaza duplicación y cruces parciales, contenidos y envolventes',()=>{for(const [time,duration] of [['19:00',90],['18:30',60],['20:00',60],['19:15',60],['18:30',120]])assert.equal(overlaps(base,{...base,id:'b',time,duration}),true)});
test('permite reservas consecutivas sin superposición',()=>{assert.equal(overlaps(base,{...base,time:'20:30'}),false);assert.equal(overlaps(base,{...base,time:'18:00',duration:60}),false)});
test('otra mesa, otra fecha y reserva cancelada no bloquean',()=>{assert.equal(overlaps(base,{...base,table:4}),false);assert.equal(overlaps(base,{...base,date:'2030-05-21'}),false);assert.equal(overlaps({...base,status:'cancelled'},base),false)});
test('disponibilidad respeta capacidad y ocupación',()=>{const ids=available([base],{...base,id:'b',guests:4}).map(t=>t.id);assert.deepEqual(ids,[4,5,6])});
test('editar excluye su propia reserva',()=>assert.equal(validate([base],base,now),''));
test('rechaza conflicto al confirmar',()=>assert.match(validate([base],{...base,id:'b'},now),/reservada/));
test('rechaza fecha pasada, aforo insuficiente y cierre',()=>{assert.match(validate([],{...base,date:'2030-05-18'},now),/futuras/);assert.match(validate([],{...base,table:1},now),/capacidad/);assert.match(validate([],{...base,time:'22:00'},now),/atención/)});
test('validaciones de nombre, teléfono, grupo y duración',()=>{for(const patch of [{name:''},{phone:'abc'},{guests:9},{duration:30}])assert.notEqual(validate([],{...base,...patch},now),'')});
test('rechaza fechas inexistentes y acepta año bisiesto',()=>{assert.equal(validDate('2030-02-30'),false);assert.equal(validDate('2032-02-29'),true);assert.match(validate([],{...base,date:'2030-02-30'},now),/válida/)});
test('la fecha y la validación usan Perú independientemente del dispositivo',()=>{assert.equal(dateKey(new Date('2030-05-20T03:00:00Z')),'2030-05-19');assert.equal(validate([],base,new Date('2030-05-20T23:59:00Z')),'');assert.match(validate([],base,new Date('2030-05-21T00:00:00Z')),/futuras/)});
test('intervalos de quince minutos y notas limitadas',()=>{assert.match(validate([],{...base,time:'19:07'},now),/15 minutos/);assert.match(validate([],{...base,notes:'x'.repeat(251)},now),/250/)});
test('rechaza tipos incorrectos sin lanzar errores',()=>{for(const patch of [{name:5},{phone:987654321},{date:[]},{time:['19:00']}])assert.notEqual(validate([],{...base,...patch},now),'')});
test('búsqueda por número de reserva acepta código de ticket con o sin #, minúsculas e ID completo',()=>{
  const rows=[
    {...base,id:'f47ac10b-58cc-4372-a567-0e02b2c3d479',name:'Carmen Velásquez',status:'confirmed'},
    {...base,id:'99887766-aaaa-4372-a567-0e02b2c3d479',name:'Luis Torres',status:'cancelled'}
  ];
  assert.equal(formatReservationCode(rows[0].id),'F47AC10B');
  assert.equal(normalizeReservationCode('  #f47a c10b '),'F47AC10B');
  assert.equal(findReservationByCode(rows,'#f47ac10b').reservation?.id,rows[0].id);
  assert.equal(findReservationByCode(rows,'F47AC10B').reservation?.id,rows[0].id);
  assert.equal(findReservationByCode(rows,rows[0].id).reservation?.id,rows[0].id);
  assert.equal(findReservationByCode(rows,'99887766').reservation?.status,'cancelled');
});
test('búsqueda por número de reserva rechaza códigos cortos, inexistentes o ambiguos',()=>{
  const rows=[
    {...base,id:'abcdef11-0000-0000-0000-000000000001'},
    {...base,id:'abcdef22-0000-0000-0000-000000000002'}
  ];
  assert.match(findReservationByCode(rows,'#123').error,/mínimo 6/);
  assert.match(findReservationByCode(rows,'ZZZZZZZZ').error,/No encontramos/);
  assert.match(findReservationByCode(rows,'ABCDEF').error,/más de una reserva/);
  assert.equal(findReservationByCode(rows,'ABCDEF11').reservation?.id,rows[0].id);
});
test('mesas bloqueadas se excluyen de disponibilidad, fallan validación y muestran estado blocked',()=>{
  const blocked=[{table:4,reason:'Mantenimiento'}];
  const ids=available([],{...base,guests:4},blocked).map(t=>t.id);
  assert.deepEqual(ids,[3,5,6]);
  assert.match(validate([],{...base,table:4},now,blocked),/bloqueada.*Mantenimiento/);
  const st=getTableStatus([],4,'2030-05-20','19:00',blocked);
  assert.equal(st.status,'blocked');
  assert.equal(st.block?.reason,'Mantenimiento');
});

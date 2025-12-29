const bcrypt = require('bcryptjs');

const password = '123456'; // La contraseña que usarás en el login
const saltRounds = 10;

bcrypt.hash(password, saltRounds, function(err, hash) {
  if (err) throw err;
  console.log('Hash generado:', hash);
});
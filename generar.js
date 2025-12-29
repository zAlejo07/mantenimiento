const bcrypt = require('bcryptjs');
const hash = '$2b$10$bCkH/Usn2zyHK3GsT/Axc.aECK7V4cJdBQjNCceaFqg8QqsWjORia';
const password = '123456'; // o la contraseña que usaste

bcrypt.compare(password, hash, function(err, res) {
  console.log('¿Coincide?', res); // debe ser true
});



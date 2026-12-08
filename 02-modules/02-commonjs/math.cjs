// Module CommonJS (ancien système, encore très présent dans les projets existants)
// L'extension .cjs force le mode CommonJS même si package.json dit "type": "module".

function additionner(a, b) {
  return a + b;
}

function soustraire(a, b) {
  return a - b;
}

module.exports = { additionner, soustraire };
// ou : exports.additionner = additionner;

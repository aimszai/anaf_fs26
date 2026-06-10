const nerdamer = require('nerdamer');
require('nerdamer/Algebra');
require('nerdamer/Calculus');
require('nerdamer/Solve');

try {
  // Test 1: Simple intersection
  console.log("Test 1:");
  const sol1 = nerdamer.solveEquations(['x+y=2', 'x-y=0']);
  console.log(sol1.toString());

  // Test 2: Lagrange Multipliers for f(x,y)=4xy, g(x,y)=x^2/2 + y^2 - 1 = 0
  // dL/dx = 4y + s*x = 0
  // dL/dy = 4x + 2*s*y = 0
  // dL/ds = x^2/2 + y^2 - 1 = 0
  console.log("Test 2:");
  const sol2 = nerdamer.solveEquations([
    '4*y + s*x = 0',
    '4*x + 2*s*y = 0',
    'x^2/2 + y^2 - 1 = 0'
  ]);
  console.log(sol2.toString());
} catch(e) {
  console.log("Error:", e.message);
}

const { parse, derivative, simplify } = require('mathjs');

try {
  const f = parse('4*x*y');
  const g = parse('x^2/2 + y^2 - 1');
  
  // L = f + s * g
  // wait, mathjs doesn't easily substitute expressions, let's just do them individually
  const dLdx_f = derivative(f, 'x');
  const dLdx_g = derivative(g, 'x');
  // L_x = dLdx_f + s * dLdx_g
  const dLdx = simplify(`(${dLdx_f.toString()}) + s * (${dLdx_g.toString()})`);
  console.log('dL/dx:', dLdx.toString());
  
} catch (e) {
  console.log(e.message);
}

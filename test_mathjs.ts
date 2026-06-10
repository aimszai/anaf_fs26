import { parse, simplify } from 'mathjs';

console.log(simplify(parse('3t^2')).toString());
console.log(simplify(parse('3*t^2')).toString());
console.log(simplify(parse('3 * t ^ 2')).toString());
console.log(simplify(parse('t^2 * 3')).toString());
console.log(simplify(parse('3t^2')).toTex());

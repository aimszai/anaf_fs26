import { simplify, parse } from 'mathjs';

const expr1 = parse('(e^t * cos(t) - e^t * sin(t))^2 + (e^t * sin(t) + e^t * cos(t))^2');
console.log('expr1 simplified:', simplify(expr1).toString());

const expr2 = parse('(6t)^2 + (6t^2)^2');
console.log('expr2 simplified:', simplify(expr2).toString());

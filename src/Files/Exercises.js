export const exercises=[{
    id:1,
    title:"ex1",
    enonce:"faire une fonction en js qui permet de faire une somme de 2 chiffres et qui retourne le resultat",
    instruction:`function Somme(a,b){\n //write your code here \n}`,
    fnname:"Somme",
    tests:[{name:"all positif",arg:[1,2],result:3},
{name:"nnegative",arg:[-1,-2],result:-3},
{name:"zero",arg:[0,2],result:2}]
},
{
    id:2,
    title:"ex2",
    enonce:"cree une fonction qui permet de reverser un tableau",
    instruction:`function Reverse(array){\n //your code here \n}`,
    fnname:"Reverse",
    tests:[{name:"simple array",arg:[[1,2,3,4,5]],result:[5,4,3,2,1]},
{name:"empty",arg:[[]],result:[]},
{name:"one thing",arg:[[1]],result:[1]}]
},{
    id:3,
    title:"ex3",
    enonce:"cree une fonction IsEven(n) qui retourne true si le nombre est pair et false sinon",
    instruction:`function IsEven(n){\n //your code here \n}`,
    fnname:"IsEven",
    tests:[{name:"pair",arg:[4],result:true},
{name:"impair",arg:[7],result:false},
{name:"zero",arg:[0],result:true},
{name:"negatif pair",arg:[-2],result:true}]
},
{
    id:4,
    title:"ex4",
    enonce:"cree une fonction Max(array) qui retourne le plus grand nombre d'un tableau",
    instruction:`function Max(array){\n //your code here \n}`,
    fnname:"Max",
    tests:[{name:"simple array",arg:[[1,5,3]],result:5},
{name:"negative numbers",arg:[[-4,-2,-9]],result:-2},
{name:"one thing",arg:[[7]],result:7}]
},
{
    id:5,
    title:"ex5",
    enonce:"cree une fonction CountVowels(text) qui retourne le nombre de voyelles (a e i o u) d'un texte, majuscules comprises",
    instruction:`function CountVowels(text){\n //your code here \n}`,
    fnname:"CountVowels",
    tests:[{name:"simple word",arg:["hello"],result:2},
{name:"no vowel",arg:["xyz"],result:0},
{name:"uppercase",arg:["AEIOU"],result:5},
{name:"empty",arg:[""],result:0}]
}]

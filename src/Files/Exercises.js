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
    tests:[{name:"simple array",arg:[1,2,3,4,5],result:[5,4,3,2,1]},
{name:"empty",arg:[],result:[]},
{name:"one thing",arg:[1],result:[1]}]
}]

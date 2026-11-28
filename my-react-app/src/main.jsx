import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { BrowserRouter } from 'react-router-dom'
import App from './App'


createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App/>
  </BrowserRouter>,
)


/*

for(var i = 1; i <= 5; i++){
  console.log(i);
}
console.log(i);

for(let j = 1; j <= 5; j++){
  console.log(j);
}

*/

/*

const person={
  name:"Ayush",
  email:"dixitayush061@gmail.com",
  walk(){
    // console.log("Can walk");
    console.log(this);
  },
  talk(){
    console.log("Can talk");
  }
}

// console.log(person.name);
// console.log(person.email);
person.talk();
person.walk();

*/

/*
function square(n){
  return n*n;
}
console.log(square(8));
*/

/*

const square = n => n*n;
console.log(square(8));

const jobs=[
  {id:1,isActive:true},
  {id:2,isActive:true},
  {id:3,isActive:false},
  {id:4,isActive:true}
];

const activeJobs=jobs.filter(function(job){
  return job.isActive;
});

const activejobs = jobs.filter(job=>job.isActive);
console.log(activeJobs);

const colors = ["Red","Green","Blue"];
//const item=colors.map(function(c){
//  return c;
//});
//console.log(item);

const item = colors.map((color)=>color);
console.log(item);

const address = {
  street:"Salkia",
  city:"kolkata",
  country:"India"
}

// console.log(address.street);
// console.log(address.city);
// console.log(address.country);

//const {street,city,country} = address;

const {street,city:c,country} = address;
console.log(street,c,country);

const a1 = [1,2,3];
const a2 = [4,5,6];

const combine = [...a1,...a2];
console.log(combine);

const comb1 = [0,...a1,8,...a2,9];
console.log(comb1);

*/

/*

import { teacher } from "./teacher.js";

let obj = new teacher("Amitabh","B.tech");
console.log(obj.name);
console.log(obj.degree);
obj.walk();
obj.talk();
obj.teach();


/*

// WAP to check the number is positive or negative or zero and also
// check the number is odd or even using class and oop

class NumberCheck {
  constructor(num) {
    this.num = num;
  }

  checkNumber() {
    if (this.num > 0) {
      return "Positive";
    } else if (this.num < 0) {
      return "Negative";
    } else {
      return "Zero";
    }
  }

  checkOddEven() {
    if (this.num % 2 === 0) {
      return "Even";
    } else {
      return "Odd";
    }
  }
}

let number = 10;

let obj = new NumberCheck(number);

console.log("Number:", number);
console.log("Number is:", obj.checkNumber());
console.log("Number is:", obj.checkOddEven());

*/

// Inheritance - Reuse the code


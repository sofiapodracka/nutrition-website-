// Two recipes per combination, grouped by time and cooking preference.
const meals = [
 ["Berry oat parfait",5,"Yogurt,Berries,Rolled oats","Layer yogurt, berries and oats in a glass. Finish with a spoonful of berries."],
 ["Banana breakfast wrap",5,"Tortilla,Seed butter,Banana","Spread seed butter on a tortilla. Roll around a peeled banana and slice into rounds."],
 ["Eggs on sourdough",10,"Eggs,Sourdough,Olive oil","Toast the bread. Whisk the eggs and stir in an oiled pan until fully set. Spoon onto toast."],
 ["Apple cinnamon oats",12,"Rolled oats,Milk,Apple,Cinnamon","Simmer the oats in milk according to the packet. Stir in grated apple and cinnamon."],
 ["Fruit & oat bowl",5,"Yogurt,Banana,Rolled oats,Cinnamon","Slice banana over yogurt. Sprinkle with oats and cinnamon."],
 ["Crunchy hummus pita",7,"Pita,Hummus,Cucumber,Carrot","Open the pita, spread hummus inside and fill with cucumber slices and grated carrot."],
 ["Tofu rice bowl",15,"Cooked rice,Tofu,Peas,Olive oil","Brown cubed tofu in oil. Add peas and cooked rice, stirring until steaming hot throughout."],
 ["Black bean quesadilla",12,"Tortilla,Canned black beans,Cheddar","Drain the beans. Fold into a tortilla with grated cheddar and toast in a pan until golden on both sides."],
 ["Lemon chickpea salad",8,"Canned chickpeas,Cucumber,Lemon,Sourdough","Drain chickpeas, dice cucumber and mix with lemon juice. Serve with bread."],
 ["Tomato mozzarella sandwich",5,"Sourdough,Tomatoes,Mozzarella,Basil","Layer sliced tomato and mozzarella on bread. Add basil and close the sandwich."],
 ["Spinach & bean pasta",20,"Pasta,Spinach,Canned white beans,Olive oil","Cook pasta according to the packet. Warm drained beans and spinach in oil and toss with the pasta."],
 ["Pepper omelette",15,"Eggs,Bell pepper,Olive oil,Sourdough","Soften diced pepper in oil, pour over beaten eggs and cook until fully set. Serve with toast."],
 ["Roasted chickpea bowl",30,"Canned chickpeas,Olive oil,Cooked quinoa,Cucumber,Tomatoes,Avocado,Lemon,Parsley","Drain and dry the chickpeas. Toss with oil and roast at 200°C for 20–25 minutes. Serve over quinoa with sliced vegetables, avocado, lemon juice and parsley."]
];

// Reference weight, protein, carbohydrate, fat, fibre (grams).
const foods=[
 ["Firm tofu",150,21,3,11,0],["Brown rice, cooked",103,3,24,1,1.5],
 ["Lentils, boiled",146,13,29,1,6.2],["Whole wheat bread",35,3,16,1,2.4],
 ["Peanut butter, natural",31,7,7,16,2.5],["Almonds, dried",36,8,7,18,4.2],
 ["Banana",118,1,27,0,2.1],["Apple with skin",138,0,19,0,2.6],
 ["Blueberries",77,1,11,0,2],["Strawberries",84,1,6,0,1.9],
 ["Silken tofu",150,7,4,4,0.2],["Chickpeas, canned with liquid",178,9,40,2,7.8]
];
const names=["Protein","Carbs","Fat","Fibre"];
const colors=["#e8a6bd","#f4b8c8","#f7c9d8","#d9a7c7"];
const $=id=>document.getElementById(id);
function el(tag,text){const item=document.createElement(tag);item.textContent=text;return item}
const state={custom:[],rows:[[0,150],[1,103],[2,146]],demo:true,plan:{},done:[]};
try{Object.assign(state,JSON.parse(localStorage.getItem("fieldfare2")))}catch{}
function save(){
 try{localStorage.setItem("fieldfare2",JSON.stringify(state))}
 catch{$("status").textContent="Storage unavailable. Changes last only until reload."}
}
foods.push(...state.custom);
foods.forEach(([name])=>$("food").add(new Option(name)));
for(const name of names){
 const label=el("label",name+" (g)");
 const input=document.createElement("input");
 Object.assign(input,{type:"number",min:"0",max:"100",step:"any",required:true});
 label.append(input);
 $("custom").insertBefore(label,$("custom").lastElementChild);
}
$("custom").onsubmit=e=>{
 e.preventDefault();
 const [title,...values]=Array.from(e.target.querySelectorAll("input"),x=>x.value.trim());
 const [p,c,f,b]=values.map(Number);
 if(b>c||p+c+f>100.01)return alert("Check the values per 100 g. Fibre must be included in total carbs.");
 const food=[title,100,p,c,f,b];
 foods.push(food);state.custom.push(food);
 $("food").add(new Option(title));$("food").selectedIndex=foods.length-1;
 e.target.reset();save();$("grams").focus();
};
const calculate=([id,g])=>foods[id].slice(2).map(n=>n*g/foods[id][1]);
function render(){
 const totals=[0,0,0,0];$("rows").replaceChildren();
 state.rows.forEach((row,i)=>{
  const div=el("div","");div.className="row";
  const values=calculate(row);
  values.forEach((n,j)=>totals[j]+=n);
  const remove=el("button","×");remove.setAttribute("aria-label","Remove "+foods[row[0]][0]);
  remove.onclick=()=>{state.rows.splice(i,1);state.demo=false;render()};
  div.append(el("span",foods[row[0]][0]+" · "+row[1]+" g"),el("small",values.map((n,j)=>names[j]+" "+n.toFixed(1)).join(" / ")),remove);
  $("rows").append(div);
 });
 $("stats").replaceChildren();
 totals.forEach((n,i)=>{
  const block=el("span","● "+names[i]);block.style.color=colors[i];
  block.append(el("b",n.toFixed(1)+" g"));$("stats").append(block);
 });
 const [p,c,f]=totals,sum=p+c+f,a=100*p/sum,b=100*(p+c)/sum;
 document.querySelector(".ring").style.background=sum?
 "conic-gradient("+colors[0]+" 0 "+a+"%,"+colors[1]+" "+a+"% "+b+"%,"+colors[2]+" "+b+"% 100%)":"#426459";
 $("mode").textContent=state.demo?"EXAMPLE • ADD A FOOD TO START YOUR OWN":"YOUR FOODS • "+state.rows.length+" ITEMS";
 save();
}
$("entry").onsubmit=e=>{
 e.preventDefault();if(state.demo)state.rows=[];
 state.demo=false;state.rows.push([$("food").selectedIndex,+$("grams").value]);render();
};
$("empty").onclick=()=>{state.demo=false;state.rows=[];render()};
const slots=["Breakfast","Lunch","Snack","Dinner"];
function matches(i){
 const cold=[0,1,4,5,8,9].includes(i);
 const plant=[1,5,6,8,10,12].includes(i);
 const avoid=$("avoid").value.toLowerCase().split(",").map(x=>x.trim()).filter(Boolean);
 const keywords=meals[i][2].toLowerCase().replace(/tofu/g,"tofu soy").replace(/cheddar|mozzarella|yogurt/g,"$& milk dairy");
 return (!$("prep").selectedIndex||cold===($("prep").selectedIndex===1))&&
 (!$("diet").selectedIndex||plant)&&!avoid.some(x=>keywords.includes(x));
}
function planner(){
 $("recipes").replaceChildren();$("schedule").replaceChildren();
 meals.forEach(([title,min,ingredients,method],i)=>{
  if(!matches(i))return;
  const detail=el("details","");
  detail.append(el("summary",title+" · "+min+" min"),el("p",ingredients.split(",").join(" · ")),el("p",method));
  $("recipes").append(detail);
 });
 if(!$("recipes").childElementCount)$("recipes").textContent="No matches. Try changing your filters.";
 for(const day of ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]){
  const line=el("div","");line.className="day";line.append(el("b",day));
  for(const slot of slots){
   const key=day+slot,label=el("label",slot),pick=el("select","");
   pick.setAttribute("aria-label",day+" "+slot);pick.add(new Option("Choose…",""));
   meals.forEach(([title],i)=>{
    if(matches(i)||state.plan[key]===i)pick.add(new Option((matches(i)?"":"Outside filter: ")+title,i));
   });
   pick.value=state.plan[key]??"";
   pick.onchange=()=>{
    if(pick.value==="")delete state.plan[key];else state.plan[key]=Number(pick.value);
    shopping();
   };
   label.append(pick);line.append(label);
  }
  $("schedule").append(line);
 }
}
function shopping(){
 const items=[...new Set(Object.values(state.plan).flatMap(i=>meals[i][2].split(",")))].sort();
 state.done=state.done.filter(x=>items.includes(x));$("items").replaceChildren();
 if(!items.length)$("items").textContent="Choose meals in the weekly plan to build your list.";
 for(const name of items){
  const label=el("label",name),box=el("input","");box.type="checkbox";box.checked=state.done.includes(name);
  box.onchange=()=>{state.done=state.done.filter(x=>x!==name);if(box.checked)state.done.push(name);save()};
  label.prepend(box);$("items").append(label);
 }
 save();
}
for(const id of ["prep","diet","avoid"])$(id).oninput=planner;
function highlight(){document.querySelectorAll("nav a").forEach(a=>a.classList.toggle("active",a.hash===(location.hash||"#overview")))}
window.onhashchange=highlight;
highlight();render();planner();shopping();
function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");

    const button = document.getElementById("darkModeBtn");

    if (document.body.classList.contains("dark-mode")) {
        button.textContent = "☀️ Light Mode";
    } else {
        button.textContent = "🌙 Dark Mode";
    }
}

/* Source checks describe provenance, never kitchen testing or lab nutrition. */
(function(root){
 'use strict';
 const hosts=new Set(['eliyaeats.com','www.budgetbytes.com','www.skinnytaste.com']);
 function key(recipe){
  const value=JSON.stringify([recipe.id,recipe.name,recipe.servings,recipe.ings,recipe.method,recipe.source,recipe.sourceIngredients,recipe.sourceNutrition]);
  let a=2166136261,b=3339675911;
  for(let i=0;i<value.length;i++){a=Math.imul(a^value.charCodeAt(i),16777619);b=Math.imul(b^value.charCodeAt(i),16777619);}
  return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0');
 }
 function checked(recipe){
  const check=recipe?.sourceCheck;if(check?.status!=='checked'||check.version!==1||check.dataKey!==key(recipe)||!/^\d{4}-\d{2}-\d{2}/.test(check.checkedAt||'')||!Array.isArray(recipe.sourceIngredients)||!recipe.sourceIngredients.length||!Array.isArray(recipe.method)||!recipe.method.length)return false;
  if(check.basis==='supplied-screenshots')return recipe.creator==='Panacea Palm'&&check.evidence==='User-supplied recipe caption screenshots';
  try{const url=new URL(recipe.source);return check.basis==='publisher-page'&&url.protocol==='https:'&&!url.username&&!url.password&&hosts.has(url.hostname)&&/^[a-f0-9]{64}$/.test(check.pageHash||'');}catch{return false;}
 }
 function personal(recipe,state={}){return Boolean(recipe?.custom||(state.customRecipes||[]).some(row=>row.id===recipe?.id));}
 function selectable(recipe,state={}){return checked(recipe)||personal(recipe,state);}
 function nutrition(recipe){
  if(!checked(recipe))return null;const n=recipe.sourceNutrition,known=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
  if(n?.basis!=='per-serving'||!['kcal','p','c','f'].every(k=>known(n[k]))||n.kcal<=0||n.kcal>10000)return null;
  if(Math.abs(n.kcal-n.p*4-n.c*4-n.f*9)>Math.max(70,n.kcal*.4))return null;
  return {kcal:n.kcal,p:n.p,c:n.c,f:n.f,complete:true,source:'publisher',missing:[],assumptions:['Publisher/creator per-serving estimate; brands, optional toppings and measurements can change the result.']};
 }
 function reviewDraft(value,recipes,state){
  const byId=new Map(recipes.map(row=>[row.id,row]));let changed=false;
  for(const [category,choice] of Object.entries(value.choices||{})){
   const ids=typeof choice==='string'&&choice.startsWith('recipe:')?[choice.slice(7)]:choice==='keep'?(value.tailoredMeals?.[category]?.recipeIds||[]):[];
   if(ids.some(id=>!selectable(byId.get(id),state))){value.choices[category]='auto';changed=true;}
  }
  return changed;
 }
 // Bound ingredient matching work, retaining explicit choices before a balanced automatic sample.
 function plannerPool(rows,requiredIds=[],maxRequirements=380){
  const budget=root.MealBudgetCore;if(!budget)return rows;
  const selected=[],seen=new Set(),requirements=new Set(),required=new Set(requiredIds);
  const keys=row=>(row.ings||[]).filter(([name])=>!budget.isCookingWater(name)).map(([name,,unit])=>budget.canonicalIngredientName(name)+'::'+budget.unitMeta(unit,name).dim);
  const add=(row,force=false)=>{if(seen.has(row.id))return;const next=new Set([...requirements,...keys(row)]);if(!force&&next.size>maxRequirements)return;selected.push(row);seen.add(row.id);for(const key of next)requirements.add(key);};
  for(const row of rows)if(required.has(row.id))add(row,true);
  const groups=['Breakfast','Lunch','Dinner','Snack','Fruit'].map(cat=>rows.filter(row=>row.cat===cat&&!required.has(row.id)));
  for(let i=0;i<Math.max(0,...groups.map(group=>group.length));i++)for(const group of groups)if(group[i])add(group[i]);
  return selected;
 }
 root.SourceRecipesCore=Object.freeze({key,checked,personal,selectable,nutrition,reviewDraft,plannerPool});
})(globalThis);

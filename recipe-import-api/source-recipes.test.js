import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import '../public/source-recipes-core.js';
import '../public/source-checked-recipes.js';
import '../public/budget-core.js';
import '../public/equipment-core.js';
import '../public/recipe-library-core.js';
const rows=globalThis.SOURCE_CHECKED_RECIPES,Core=globalThis.SourceRecipesCore;
const audit=JSON.parse(await readFile(new URL('../data/source-recipe-audit.json',import.meta.url)));

test('source bank has original yields, traceable evidence, usable macros and independent methods for meals and snacks',()=>{
 assert.equal(rows.length,81);assert.equal(new Set(rows.map(r=>r.id)).size,81);assert.equal(audit.recipes.length,81);
 for(const r of rows){assert.ok(Core.checked(r),r.id);assert.ok(Core.nutrition(r)?.complete,r.name);assert.ok(r.servings>0,r.name);assert.ok(r.ings.every(([name,q,u])=>name&&q>0&&['g','ml','piece','slice','portion'].includes(u)),r.name);assert.ok(r.method.length>=2,r.name);assert.ok(r.equipment.every(e=>KitchenEquipment.names.includes(e)),r.name);assert.equal(r.testedInKitchen,false);assert.equal(r.image,undefined);assert.ok(audit.recipes.some(a=>a.id===r.id),r.id);}
 assert.equal(rows.filter(r=>r.cat==='Snack').length,32);assert.ok(rows.some(r=>r.cat==='Breakfast'));assert.ok(rows.some(r=>r.cat==='Lunch'));assert.ok(rows.some(r=>r.cat==='Dinner'));assert.equal(audit.excluded.length,3);
});
test('source edits invalidate attribution and publisher nutrition, while personal recipes remain explicit personal choices',()=>{
 const original=rows[0];for(const update of [{servings:999},{ings:[['Made up amount',1,'g']]},{method:['Invented procedure']},{source:'https://example.com/'}]){const edited={...original,...update};assert.equal(Core.checked(edited),false);assert.equal(Core.nutrition(edited),null);assert.equal(Core.selectable(edited,{}),false);}
 assert.equal(Core.selectable({id:'old-app-creation'},{}),false);assert.equal(Core.selectable({id:'personal',custom:true},{}),true);assert.equal(Core.checked({id:'personal',custom:true}),false);assert.equal(Core.selectable({id:'mine'},{customRecipes:[{id:'mine'}]}),true);
});
test('draft retirement changes draft choices without overwriting the saved plan, pantry or profile',()=>{
 const state={week:[{day:'Monday',meals:['legacy']}],pantry:[{name:'Oats',qty:500}],profile:{tailoredMeals:{Dinner:{recipeIds:['legacy']}}}},before=structuredClone(state);
 const draft={choices:{Breakfast:'recipe:'+rows[0].id,Lunch:'recipe:legacy',Dinner:'keep'},tailoredMeals:structuredClone(state.profile.tailoredMeals)};
 assert.equal(Core.reviewDraft(draft,rows,state),true);assert.equal(draft.choices.Lunch,'auto');assert.equal(draft.choices.Dinner,'auto');assert.equal(draft.choices.Breakfast,'recipe:'+rows[0].id);assert.deepEqual(state,before);
});
test('the supplied Panacea recipes keep their actual quantities and creator claims',()=>{
 const butter=rows.find(r=>r.creator==='Panacea Palm'&&/Butter/.test(r.name)),onion=rows.find(r=>r.creator==='Panacea Palm'&&/Onion/.test(r.name));
 assert.equal(butter.servings,5);assert.deepEqual(butter.ings.find(x=>/chicken thighs/i.test(x[0])),['Boneless skinless chicken thighs',800,'g']);assert.equal(Core.nutrition(butter).p,46);assert.equal(Core.nutrition(butter).kcal,521);assert.equal(onion.servings,4);assert.match(onion.modifications,/not visible/);assert.match(butter.storageNotes,/two days/);assert.equal(butter.sourceCheck.basis,'supplied-screenshots');
});
test('source pack quantities, decimal pounds and batch servings survive normalization',()=>{
 const get=slug=>rows.find(r=>r.source.endsWith('/'+slug+'/'));
 assert.equal(get('easy-teriyaki-chicken').ings.find(x=>/chicken thighs/.test(x[0]))[1],793.786648);
 const maple=rows.find(r=>/Maple Dijon/.test(r.name));assert.equal(maple.ings.find(x=>/chicken thighs/.test(x[0]))[1],680.388555);assert.equal(maple.ings.find(x=>/Brussels/.test(x[0]))[1],340.194277);
 const tuna=rows.find(r=>/Creamy Tuna Pasta/.test(r.name));assert.ok(tuna.ings.find(x=>/tuna/i.test(x[0]))[1]>240);
 const french=rows.find(r=>/Fosters/.test(r.name));assert.equal(french.ings.find(x=>/Challah/.test(x[0]))[1],283.495231);
 const chicken=rows.find(r=>/Creamy Chicken Funghi/.test(r.name));const list=MealBudgetCore.buildShopping({recipes:[chicken],week:[{day:'Monday',meals:[chicken.id]}],mealServings:{'Monday::0':1}});assert.equal(list['chicken breast'].groups.mass.need,500/chicken.servings);
});
test('dips and individual dumplings are pairings, never automatic standalone meals',()=>{
 const pairs=rows.filter(r=>r.automaticMeal===false);assert.ok(pairs.length>=6);for(const r of pairs)assert.equal(RecipeLibraryCore.planReady({...r,nutrition:Core.nutrition(r)}),false,r.name);
 const selected=RecipeLibraryCore.selectPlannerRecipes(rows.map(r=>({...r,nutrition:Core.nutrition(r)})),{profile:{equipment:KitchenEquipment.names},favorites:[]});assert.ok(selected.length>40);assert.ok(selected.every(r=>r.automaticMeal!==false));
});

test('ingredient matching is bounded without losing explicit choices or whole meal categories',()=>{
 const candidates=rows.filter(r=>r.automaticMeal!==false).map(r=>({...r,nutrition:Core.nutrition(r)})),required=[candidates.at(-1).id],selected=Core.plannerPool(candidates,required),keys=new Set(selected.flatMap(r=>r.ings.filter(([name])=>!MealBudgetCore.isCookingWater(name)).map(([name,,unit])=>MealBudgetCore.canonicalIngredientName(name)+'::'+MealBudgetCore.unitMeta(unit,name).dim)));
 assert.ok(keys.size<=380);assert.ok(selected.some(r=>r.id===required[0]));for(const category of ['Breakfast','Lunch','Dinner','Snack'])assert.ok(selected.filter(r=>r.cat===category).length>=5,category);
});

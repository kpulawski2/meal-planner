import assert from 'node:assert/strict';
import path from 'node:path';
export async function sourceRecipeChecks(page,output){
 const prior=await page.evaluate(()=>structuredClone(state));
 await page.evaluate(()=>{showTab('recipes');clearRecipeFilters();});
 assert.match(await page.locator('#recipes .page-heading').innerText(),/81 recipes/);
 assert.equal(await page.locator('[data-recipe-id="tuna"]').count(),0);
 await page.locator('#recipeSearch').fill('Butter Chicken Pasta');assert.ok(await page.locator('#recipeResults .recipe-card').count()>=1);
 await page.locator('#recipeResults .recipe-card').filter({hasText:'Butter Chicken Pasta'}).getByRole('button',{name:'View recipe',exact:true}).click();
 assert.match(await page.locator('#sheet').innerText(),/Publisher\/creator nutrition · estimate/);assert.match(await page.locator('#sheet').innerText(),/Source checked · Panacea Palm/);
 await page.getByText('Original ingredients & source notes',{exact:true}).click();assert.match(await page.locator('#sheet').innerText(),/800/);assert.match(await page.locator('#sheet').innerText(),/five-to-six-day/);
 assert.equal(await page.locator('#recipeTargetServings').inputValue(),'1');assert.match(await page.locator('#recipeIngredientPreview').innerText(),/160 g/);await page.locator('#sheet .close').click();
 await page.evaluate(()=>{clearRecipeFilters();setRecipeCategory('Snack');});assert.equal(await page.evaluate(()=>currentRecipeMatches.length),32);
 const payload=await page.evaluate(()=>budgetPlannerPayload({...state.profile,equipment:KitchenEquipment.names,cookTime:1440,protein:0,nutritionTargets:{}}));assert.ok(payload.recipes.length>40);assert.ok(payload.recipes.every(r=>r.id.startsWith('source-')));assert.ok(payload.recipes.every(r=>r.nutrition.source==='publisher'));assert.ok(payload.recipes.every(r=>r.automaticMeal!==false));
 const result=await page.evaluate(async()=>{const p={...state.profile,days:2,budget:80,calories:2400,protein:80,equipment:KitchenEquipment.names,cookTime:1440,nutritionTargets:{calorieMode:'max',fatMax:null,carbs:null}};return fetchBudgetPlan(budgetPlannerPayload(p),new AbortController().signal);});assert.equal(result.status,'feasible',JSON.stringify(result.warnings));assert.ok(result.week.every(day=>day.meals.every(id=>id.startsWith('source-'))));
 await page.evaluate(()=>WeekPlannerUI.open());assert.equal(await page.locator('#week-meal-Dinner option[value="recipe:extra31"]').count(),0);assert.ok(await page.locator('#week-meal-Dinner option[value^="recipe:source-"]').count()>5);await page.locator('#sheet .close').click();
 const saved=await page.evaluate(()=>{const x=structuredClone(state);delete x.weekDraft;return x;});delete prior.weekDraft;assert.deepEqual(saved,prior);
 await page.evaluate(()=>{clearRecipeFilters();showTab('recipes');});await page.screenshot({path:path.join(output,'phone-source-recipes.png'),fullPage:true});return {sourceCheckedRecipes:81,snacksDessertsAndDips:32,originalIngredients:true,publisherNutrition:true,sourceOnlyAutomaticPlan:true,legacyHidden:true,savedDataPreserved:true};
}

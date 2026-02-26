import { test, expect, request} from '@playwright/test';
import tags from '../test-data/tags.json'


test.beforeEach(async ({page}) => {
  // await page.route ('*/**/api/tags', async route => { //mocking API using 'page.route'

  //   await route.fulfill({         //am modificat tag-urile de pe pagina
  //     body: JSON.stringify(tags)
  //   })
  // })

  // await page.waitForTimeout(500)
  await page.goto('https://conduit.bondaracademy.com/')
})


test('has title', async ({ page }) => {

   await page.route('*/**/api/articles*', async route => { //am interceptat api call-ul
    const response = await route.fetch() //cu metoda fetch() API call-ul se termina si intoarce rezultatele gasite
    const responseBody = await response.json() //am pus response-ul sub forma de json
    responseBody.articles[0].title = "This is a MOCK test title" //modificam titlul primului articol
    responseBody.articles[0].description = "This is a MOCK description" //modificam descrierea primului articol

    await route.fulfill({ //route.fulfill: Spune Playwright-ului: "Am terminat de interceptat această rută, acum trimite acest răspuns înapoi către aplicație"
      
      body: JSON.stringify(responseBody) //body: JSON.stringify(responseBody): Aici definești conținutul pe care îl va primi aplicația ta.
                                         // De cele mai multe ori, aplicațiile web moderne așteaptă date în format JSON.
                                         //JSON.stringify transformă un obiect JavaScript într-un string, pentru a putea fi trimis prin protocolul HTTP.
    })

  })

  await page.getByText('Global Feed').click()
  // Expect a title "to contain" a substring.
  await expect(page.locator('.navbar-brand')).toHaveText('conduit');
  // expect first article title and description to contain the text
  await expect(page.locator('app-article-list h1').first()).toContainText("This is a MOCK test title")
  await expect(page.locator('app-article-list p').first()).toContainText("This is a MOCK description")

  
})



test ('delete article', async ({page, request}) => {

  const articleResponse = await request.post ('https://conduit-api.bondaracademy.com/api/articles/', {
    data: {"article":{"title":"This is an article to delete",
                      "description":"This is an article description",
                      "body":"This is an article body",
                      "tagList":[]}}
  })

   expect(articleResponse.status()).toEqual(201)
   await page.getByText('Global Feed').click()
   await page.getByText('This is an article to delete').click()
   await page.getByRole('button', {name: "Delete Article"}).first().click()
   await page.getByText('Global Feed').click()

   await expect(page.locator('app-article-list h1').first()).not.toContainText("This is an article to delete")



})


test ('create article', async ({page, request}) => {
  //create a new article
  await page.getByText('New Article').click()
  await page.getByPlaceholder ('Article Title').fill("Playwright training")
  await page.getByRole('textbox', {name: "What's this article about?"}).fill("playwright")
  await page.getByPlaceholder('Write your article (in markdown)').fill("Playwright is awesome!")
  await page.getByPlaceholder('Enter tags').fill('playwright')
  await page.getByRole('button', {name: " Publish Article "}).click()

  const articleResponse = await page.waitForResponse('https://conduit-api.bondaracademy.com/api/articles/')
  const articleResponseBody = await articleResponse.json()
  const articleSlugId = articleResponseBody.article.slug

  
  await expect(page.locator('.article-page h1')).toContainText("Playwright training")
  await page.getByText('Home').click()
  await page.getByText('Global Feed').click()

  await expect(page.locator('app-article-list h1').first()).toContainText("Playwright training")

  const deleteArticleResponse = await request.delete(`https://conduit-api.bondaracademy.com/api/articles/${articleSlugId}`)
  expect(deleteArticleResponse.status()).toEqual(204)





})



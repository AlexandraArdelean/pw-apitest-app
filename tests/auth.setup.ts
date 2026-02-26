import { test as setup} from '@playwright/test';
import user from '../.auth/user.json'
import fs from 'fs'  //built in library in JavaScript to work with files

const authFile = '.auth/user.json'



setup ('authentication', async({request}) => {

    // UI authentication

    // await page.goto('https://conduit.bondaracademy.com/')
    // await page.getByText('Sign in').click()
    // await page.getByRole ('textbox', {name: "Email"}).fill("aletest@test.com")
    // await page.getByRole ('textbox', {name: "Password"}).fill("Password123")
    // await page.getByRole('button', {name: "Sign in"}).click()
    // await page.waitForResponse('https://conduit-api.bondaracademy.com/api/tags')

    // await page.context().storageState({path: authFile})

    // Authentication using API
    const response = await request.post('https://conduit-api.bondaracademy.com/api/users/login', {
        data: {user: {email: "aletest@test.com", password: "Password123"}

              }
  })

    const responseBody = await response.json()
    const accessToken = responseBody.user.token

    user.origins[0].localStorage[0].value = accessToken
    fs.writeFileSync(authFile, JSON.stringify(user))
    process.env['ACCESS_TOKEN'] = accessToken

})
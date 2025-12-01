
export const sdConfig = {
  site: {
    name: 'StickerDot',
    baseUrl: 'https://www.stickerdot.co.nz',
  },

  environment: {
    live: {
      baseUrl: 'https://www.stickerdot.co.nz',
      productSample: 'https://www.stickerdot.co.nzstickers/paper/art?featured=art-paper-roll', // sample product
    },
    dev: {
      baseUrl: 'https://dev-new-product.stickerdot.co.nz/',
      buttonBadges: 'https://dev.stickerdot.co.nzbadges/button-badge?featured=1', // sample product
    },
  },

  credentials: {
    email: 'trainee81.glophics@gmail.com',
    password: '123456',
  },

  xpaths: {
    // Header & Login
    loginIcon: '//*[@id="__layout"]/div/div[1]/header/div[1]/div/div/div[2]/ul/li[2]/div/div/a',
    dropdownMenu: '//*[@id="__layout"]/div/div[1]/header/div[1]/div/div/div[2]/ul/li[2]/div/div[2]',
    signInButton: '//*[@id="__layout"]/div/div[1]/header/div[1]/div/div/div[2]/ul/li[2]/div/div[2]/ul/li[1]/button',
    loginModal: '//*[@id="#modal"]/div/div',
    emailField: '//*[@id="#modal"]/div/div/div[2]/div/form/div[1]/div/input',
    passwordField: '//*[@id="#modal"]/div/div/div[2]/div/form/div[2]/div/input',
    signInSubmit: '//*[@id="#modal"]/div/div/div[2]/div/form/div[4]/button',
    errorMessage: '//*[@id="#modal"]/div/div/div[2]/div/form/p',

    uploadModalXPath: '//*[@id="__layout"]/div/div[1]/header/div[3]/div',
    artworkInputXPath: '//*[@id="__layout"]/div/div[1]/header/div[3]/div/form/label[1]/input',
    specialInstructionXPath: '//*[@id="__layout"]/div/div[1]/header/div[3]/div/form/div[1]',
    continueButtonXPath: '//*[@id="__layout"]/div/div[1]/header/div[3]/div/form/div[2]/button',
    cartCloseXPath: '//*[@id="__layout"]/div/div[1]/header/div[1]/div/div/div[2]/ul/li[3]/div/a',
  },

  urls: {
    home: 'https://www.stickerdot.co.nz',
    productSample: 'https://www.stickerdot.co.nzstickers/paper/art?featured=art-paper-roll', // sample product
  },
};

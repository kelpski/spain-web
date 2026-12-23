self.__MIDDLEWARE_MATCHERS = [
  {
    "regexp": "^\\/spain-web\\/italy(?:\\/(_next\\/data\\/[^/]{1,}))?(?:\\/((?!api\\/|_next\\/|brand\\/|favicon.ico|icon|apple-icon).*))(\\.json|\\.rsc|\\.segments\\/.+\\.segment\\.rsc)?[\\/#\\?]?$",
    "originalSource": "/((?!api/|_next/|brand/|favicon.ico|icon|apple-icon).*)"
  }
];self.__MIDDLEWARE_MATCHERS_CB && self.__MIDDLEWARE_MATCHERS_CB()
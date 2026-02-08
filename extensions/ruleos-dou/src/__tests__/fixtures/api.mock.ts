export const MOCK_API_RESPONSES = {
  tokenList: {
    status: true,
    code: 200,
    msg: 'Success',
    data: {
      list: [
        {
          tokenName: 'TEST1',
          tokenSymbol: 'TST1',
          decimals: 18,
          logo: '',
          createdAt: 1704067200,
          price: '0.000001',
          marketCap: '1000000',
          holders: 100,
          volume24h: '50000',
        },
      ],
      total: 1,
      page: 1,
      pageSize: 20,
    },
  },

  tokenDetail: {
    status: true,
    code: 200,
    msg: 'Success',
    data: {
      tokenId: 1,
      tokenName: 'TEST1',
      tokenSymbol: 'TST1',
      decimals: 18,
      totalSupply: '1000000000000000000000000000',
      price: '0.000001',
      marketCap: '1000000',
      holders: 100,
      volume24h: '50000',
      logo: 'https://example.com/logo.png',
      description: 'Test Token',
      createdAt: 1704067200,
    },
  },

  douDetail: {
    status: true,
    code: 200,
    msg: 'Success',
    data: {
      id: 1,
      name: 'TEST_DOU',
      code: 'TESTCODE',
      description: 'Test DOU',
      logo: '',
      cover: '',
      members: 10,
      status: 1,
      creator: '0x1234567890123456789012345678901234567890',
      category: 'General',
    },
  },

  launchPre: {
    status: true,
    code: 200,
    msg: 'Success',
    data: {
      receiveAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
      fee: '7200000000000000000',
      douNetEnabled: false,
      douNetId: 0,
      swapInTokenType: 'NATIVE',
      competitionId: 0,
      postId: 0,
    },
  },

  launch: {
    status: true,
    code: 200,
    msg: 'Success',
    data: {
      id: 459,
      organizationId: 538,
      chainId: 801,
      creator: '0x1234567890123456789012345678901234567890',
      projectId: 1336,
      name: 'TEST_TOKEN',
      symbol: 'TEST',
      decimals: 18,
      cap: '1000000000000000000000000000',
      launchAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
    },
  },

  organizationList: {
    status: true,
    code: 200,
    msg: 'Success',
    data: {
      list: [
        {
          id: 1,
          name: 'ORG1',
          code: 'ORG1CODE',
          members: 5,
          status: 1,
        },
      ],
      total: 1,
      page: 1,
      pageSize: 10,
    },
  },
};

export const MOCK_API_ERRORS = {
  unauthorized: {
    status: false,
    code: 401,
    msg: 'Unauthorized',
  },
  notFound: {
    status: false,
    code: 404,
    msg: 'Not Found',
  },
  internalError: {
    status: false,
    code: 500,
    msg: 'Internal Error',
  },
  badRequest: {
    status: false,
    code: 400,
    msg: 'Bad Request',
  },
};

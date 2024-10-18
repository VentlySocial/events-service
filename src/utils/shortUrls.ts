export class ShortUrlEncoder {
	private static readonly BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
	private static readonly BASE = ShortUrlEncoder.BASE62.length;

	public static encode(num: number): string {
		if (num === 0) return ShortUrlEncoder.BASE62[0];
		num = num + 100000;
		let shortUrl = '';
		while (num > 0) {
			shortUrl = ShortUrlEncoder.BASE62[num % ShortUrlEncoder.BASE] + shortUrl;
			num = Math.floor(num / ShortUrlEncoder.BASE);
		}

		return shortUrl;
	}

	public static decode(shortUrl: string): number {
		let num = 0;
		for (let i = 0; i < shortUrl.length; i++) {
			num = num * ShortUrlEncoder.BASE + ShortUrlEncoder.BASE62.indexOf(shortUrl[i]);
		}
		console.log(num);
		num = num - 100000;
		return num;
	}
}

clc; clear; close all;
x = input('Enter first signal x: ');
h = input('Enter second signal h: ');
Lx = length(x); Lh = length(h);
Ly = Lx + Lh - 1;
y = zeros(1,Ly);
for n = 1:Ly
    for k = 1:Lx
        if n-k+1 >= 1 && n-k+1 <= Lh
            y(n) = y(n) + x(k)*h(n-k+1);
        end
    end
end
disp('Convolution result:'); disp(y);
subplot(3,1,1); stem(0:Lx-1,x); title('x(n)');
subplot(3,1,2); stem(0:Lh-1,h); title('h(n)');
subplot(3,1,3); stem(0:Ly-1,y); title('y(n)');
import com.abes.TestingBasics.Calc;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

public class CalcTest {
    @Test
    public void sumTest(){
        Calc calc = new Calc();
        int result = calc.sum(12,12);
        assertEquals(24,result);
    }
}
